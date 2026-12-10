// catalogos.js — Conexión de catálogos entre las páginas de configuración
// (turno.html, descansos.html, servicio.html) y los apartados que los consumen
// (kardex, formatos, anecdotario, etc.).
//
// Se incluye con:  <script src="catalogos.js"></script>
// y expone el objeto global  window.Catalogos  con:
//   Catalogos.turnos()               -> ['MATUTINO','VESPERTINO','NOCTURNO','JA', ...]
//   Catalogos.servicios()            -> ['PEDIATRIA','URGENCIAS', ...]
//   Catalogos.descansos()            -> ['LUN-MAR','MAR-MIE', ... ,'LUN-VIER', ...]
//   Catalogos.contrataciones()       -> ['BASE','HONORARIOS','EVENTUAL','CONFIANZA','INTERINATO']
//   Catalogos.descansosPorTurno(t)   -> subconjunto de descansos según el turno
//   Catalogos.poblarSelect(sel, valores, {vacio})
//   Catalogos.poblarDatalist(input, valores)   -> lista desplegable sobre un <input>
//   Catalogos.enlazarTurnoDescansos(turnoId, descansosId)
//
// Reglas de descansos por turno (igual que pide el usuario):
//   MATUTINO y VESPERTINO -> descansos pareados (LUN-MAR, MAR-MIE, MIE-JUE, ...)
//   NOCTURNO              -> descansos individuales (LUNES, MARTES, ...)
//   JA (jornada acumulada)-> LUN-VIER
(function () {
    'use strict';

    var TURNOS_KEY = 'turnosHospital';
    var DESCANSOS_KEY = 'descansosHospital';
    var SERVICIOS_KEY = 'serviciosHospital';
    var CONTRATACIONES_KEY = 'contratacionesHospital';

    var TURNOS_DEFAULT = ['MATUTINO', 'VESPERTINO', 'NOCTURNO', 'JA'];
    var DESCANSOS_DEFAULT = [
        'LUN-MAR', 'MAR-MIE', 'MIE-JUE', 'JUE-VIE', 'VIE-SAB', 'SAB-DOM', 'DOM-LUN',
        'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO',
        'LUN A VIER', ''
    ];
    var SERVICIOS_DEFAULT = [];
    var CONTRATACIONES_DEFAULT = ['BASE', 'HONORARIOS', 'EVENTUAL', 'CONFIANZA', 'INTERINATO'];

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    // Lee un catálogo del localStorage; si está vacío o corrupto, usa los defaults.
    function leer(key, defaults) {
        try {
            var raw = localStorage.getItem(key);
            if (raw) {
                var arr = JSON.parse(raw);
                if (Array.isArray(arr)) {
                    var limpio = arr.map(function (v) { return String(v == null ? '' : v).trim(); })
                                    .filter(function (v) { return v && v !== 'Sin asignar'; });
                    if (limpio.length) return limpio;
                }
            }
        } catch (e) { /* ignorar */ }
        return defaults.slice();
    }

    var Catalogos = {
        turnos: function () { return leer(TURNOS_KEY, TURNOS_DEFAULT); },
        servicios: function () { return leer(SERVICIOS_KEY, SERVICIOS_DEFAULT); },
        descansos: function () { return leer(DESCANSOS_KEY, DESCANSOS_DEFAULT); },
        contrataciones: function () { return leer(CONTRATACIONES_KEY, CONTRATACIONES_DEFAULT); },

        // Subconjunto de descansos que toca mostrar según el turno elegido.
        descansosPorTurno: function (turno) {
            var t = String(turno || '').toUpperCase().trim();
            var todos = this.descansos();
            var norm = function (v) { return String(v || '').toUpperCase().replace(/\s+/g, ''); };
            var esJA = function (v) { var n = norm(v); return n === 'LUN-VIER' || n === 'LUNAVIER'; };
            var esPareado = function (v) { return norm(v).indexOf('-') >= 0 && !esJA(v); };
            var esIndividual = function (v) { return norm(v).indexOf('-') < 0 && !esJA(v); };
            var base;
            if (t === 'JA') base = todos.filter(esJA);
            else if (t === 'NOCTURNO') base = todos.filter(esIndividual);
            else if (t === 'MATUTINO' || t === 'VESPERTINO') base = todos.filter(esPareado);
            else base = todos; // turno desconocido: todos
            // El descanso de rango LUN A VIER está disponible para cualquier turno.
            todos.filter(esJA).forEach(function (v) { if (base.indexOf(v) < 0) base.push(v); });
            return base;
        },

        // Llena un <select> con los valores. Conserva el valor actual si sigue
        // presente; si no, elige el primero (o la opción vacía si vacio !== null).
        poblarSelect: function (sel, valores, opts) {
            if (!sel) return;
            opts = opts || {};
            var actual = (sel.value || '');
            var vacio = (opts.vacio !== undefined) ? opts.vacio : '';
            var html = '';
            if (vacio !== null) html += '<option value="">' + esc(vacio || '—') + '</option>';
            for (var i = 0; i < valores.length; i++) {
                html += '<option value="' + valores[i].replace(/"/g, '&quot;') + '">' + esc(valores[i]) + '</option>';
            }
            sel.innerHTML = html;
            // restaurar selección
            var listaMay = valores.map(function (v) { return v.toUpperCase(); });
            if (actual) {
                var idx = listaMay.indexOf(actual.toUpperCase());
                if (idx >= 0) { sel.value = valores[idx]; return; }
            }
            sel.value = (vacio !== null) ? '' : (valores[0] || '');
        },

        // Pone un <datalist> sobre un <input>: el usuario puede escribir texto
        // libre o elegir del catálogo (lista desplegable sin restringir).
        poblarDatalist: function (input, valores, idDatalist) {
            if (!input) return;
            var id = idDatalist || (input.id ? 'dl-' + input.id : 'dl-' + Math.random().toString(36).slice(2));
            var dl = document.getElementById(id);
            if (!dl) {
                dl = document.createElement('datalist');
                dl.id = id;
                document.body.appendChild(dl);
                input.setAttribute('list', id);
            }
            var html = '';
            for (var i = 0; i < valores.length; i++) {
                html += '<option value="' + valores[i].replace(/"/g, '&quot;') + '"></option>';
            }
            dl.innerHTML = html;
        },

        // Enlaza el <select> de turno con el de descansos: al cambiar el turno,
        // el de descansos se repuebla con el subconjunto que corresponde.
        enlazarTurnoDescansos: function (turnoSelId, descansosSelId) {
            var tSel = document.getElementById(turnoSelId);
            var dSel = document.getElementById(descansosSelId);
            if (!tSel || !dSel) return;
            var actualizar = function () {
                Catalogos.poblarSelect(dSel, Catalogos.descansosPorTurno(tSel.value), { vacio: null });
            };
            tSel.addEventListener('change', actualizar);
            actualizar();
        }
    };

    window.Catalogos = Catalogos;
})();
