/* ============================================================
   3D 檢視器 — Three.js STL 預覽 + 幾何量測
   每個容器一個獨立場景，可自動旋轉、可拖曳。
   ============================================================ */
(function (global) {
  'use strict';

  var instances = [];

  /* 由 geometry 算體積（mm³）與表面積（mm²）
     體積用有號四面體法：V = Σ dot(a, cross(b, c)) / 6 */
  function computeGeometryStats(geometry) {
    var pos = geometry.attributes.position;
    if (!pos) return { volume: 0, area: 0, tris: 0 };

    var ax, ay, az, bx, by, bz, cx, cy, cz;
    var vol = 0, area = 0;
    var ux, uy, uz, vx, vy, vz, nx, ny, nz;

    for (var i = 0; i < pos.count; i += 3) {
      ax = pos.getX(i);     ay = pos.getY(i);     az = pos.getZ(i);
      bx = pos.getX(i + 1); by = pos.getY(i + 1); bz = pos.getZ(i + 1);
      cx = pos.getX(i + 2); cy = pos.getY(i + 2); cz = pos.getZ(i + 2);

      // 有號體積
      vol += (ax * (by * cz - bz * cy)
            - ay * (bx * cz - bz * cx)
            + az * (bx * cy - by * cx)) / 6;

      // 三角形面積 = |AB × AC| / 2
      ux = bx - ax; uy = by - ay; uz = bz - az;
      vx = cx - ax; vy = cy - ay; vz = cz - az;
      nx = uy * vz - uz * vy;
      ny = uz * vx - ux * vz;
      nz = ux * vy - uy * vx;
      area += 0.5 * Math.sqrt(nx * nx + ny * ny + nz * nz);
    }

    return { volume: Math.abs(vol), area: area, tris: pos.count / 3 };
  }

  function create(container, opts) {
    opts = opts || {};
    if (!global.THREE) return null;

    var w = container.clientWidth || 320;
    var h = container.clientHeight || 240;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 5000);
    camera.position.set(1, 0.85, 1.45);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // 光源：主光 + 工業黃補光 + 冷色輪廓光（配合工業製圖主題）
    scene.add(new THREE.AmbientLight(0xffffff, 0.36));

    var key = new THREE.DirectionalLight(0xffffff, 1.00);
    key.position.set(2.2, 3.0, 2.4);
    scene.add(key);

    var fill = new THREE.DirectionalLight(0xe5ff00, 0.32);
    fill.position.set(-2.4, 0.6, -1.2);
    scene.add(fill);

    var rim = new THREE.DirectionalLight(0x7fb0d0, 0.46);
    rim.position.set(-0.8, -1.6, -2.0);
    scene.add(rim);

    var controls = null;
    if (THREE.OrbitControls) {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.09;
      controls.enablePan = false;
      controls.rotateSpeed = 0.85;
      controls.zoomSpeed = 0.7;
    }

    var state = {
      scene: scene, camera: camera, renderer: renderer, controls: controls,
      mesh: null, stats: null, container: container,
      autoRotate: opts.autoRotate !== false,
      speed: opts.speed || 0.0042,
      color: opts.color == null ? 0xa9b2ba : opts.color,
      fit: opts.fit || 1.6,
      raf: null, running: true
    };

    function resize() {
      var nw = container.clientWidth, nh = container.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    }
    state.resize = resize;

    if (global.ResizeObserver) {
      var ro = new ResizeObserver(resize);
      ro.observe(container);
      state.observer = ro;
    } else {
      global.addEventListener('resize', resize);
    }

    function tick() {
      if (!state.running) return;
      state.raf = requestAnimationFrame(tick);
      if (state.mesh && state.autoRotate && !(controls && controls.state === -1)) {
        state.mesh.rotation.z += state.speed;
      }
      if (controls) controls.update();
      renderer.render(scene, camera);
    }

    // 拖曳時暫停自動旋轉
    if (controls) {
      controls.addEventListener('start', function () { state.autoRotate = false; });
      controls.addEventListener('end', function () {
        if (opts.autoRotate !== false) state.autoRotate = true;
      });
    }

    state.start = function () {
      if (state.raf == null) { state.running = true; tick(); }
    };
    state.stop = function () {
      state.running = false;
      if (state.raf != null) { cancelAnimationFrame(state.raf); state.raf = null; }
    };

    instances.push(state);
    state.start();
    return state;
  }

  /* 載入 STL 並置中縮放 */
  function load(state, url, onDone) {
    if (!state || !THREE.STLLoader) return;
    var loader = new THREE.STLLoader();
    loader.load(url, function (geometry) {
      if (state.mesh) {
        state.scene.remove(state.mesh);
        state.mesh.geometry.dispose();
        state.mesh.material.dispose();
      }

      state.stats = computeGeometryStats(geometry);

      geometry.center();
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();

      var bb = geometry.boundingBox;
      var size = new THREE.Vector3();
      bb.getSize(size);
      var maxDim = Math.max(size.x, size.y, size.z) || 1;
      var k = (state.fit || 1.6) / maxDim;
      geometry.scale(k, k, k);

      var mat = new THREE.MeshStandardMaterial({
        color: state.color,
        metalness: 0.52,
        roughness: 0.36,
        flatShading: false
      });

      var mesh = new THREE.Mesh(geometry, mat);
      // 讓齒輪平躺、面朝相機
      mesh.rotation.x = -Math.PI / 2;
      state.scene.add(mesh);
      state.mesh = mesh;

      if (onDone) onDone(state.stats, size);
    }, undefined, function (err) {
      if (onDone) onDone(null, null, err);
    });
  }

  function setColor(state, hex) {
    if (state && state.mesh) state.mesh.material.color.setHex(hex);
  }

  global.PPViewer = {
    create: create,
    load: load,
    setColor: setColor,
    computeGeometryStats: computeGeometryStats
  };
})(window);
