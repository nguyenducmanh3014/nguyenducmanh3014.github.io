/* ============================================================
   Chibi Mạnh — an original SVG character, drawn in code.
   chibi({outfit, mood, prop, cls, style, attrs}) -> <svg> string
   Limbs, head and eyes are driven by CSS custom properties,
   so every pose and every reaction is just a variable change.
   ============================================================ */
(function () {
  'use strict';

  var BODY =
    '<ellipse class="c-shadow" cx="100" cy="268" rx="54" ry="7"/>' +

    /* legs */
    '<g class="c-leg c-leg-l"><rect class="c-pants" x="75" y="196" width="23" height="60" rx="11"/>' +
      '<path class="c-shoe" d="M68 263q0-13 15-13h11q7 0 7 8v5q0 4-4 4H72q-4 0-4-4z"/></g>' +
    '<g class="c-leg c-leg-r"><rect class="c-pants" x="102" y="196" width="23" height="60" rx="11"/>' +
      '<path class="c-shoe" d="M132 263q0-13-15-13h-11q-7 0-7 8v5q0 4 4 4h25q4 0 4-4z"/></g>' +

    /* graduation gown skirt */
    '<path class="o-grad c-top" d="M63 188 52 246q48 12 96 0l-11-58z"/>' +

    /* left arm (behind torso) */
    '<g class="c-arm c-arm-l">' +
      '<rect class="c-skin" x="61" y="140" width="18" height="62" rx="9"/>' +
      '<rect class="c-sleeve c-long" x="61" y="140" width="18" height="56" rx="9"/>' +
      '<rect class="c-sleeve c-short" x="59" y="138" width="22" height="27" rx="10"/>' +
      '<circle class="c-skin" cx="70" cy="203" r="10.5"/>' +
      '<g class="p-diploma"><rect x="52" y="192" width="36" height="27" rx="3" fill="#D63A2F"/>' +
        '<circle cx="70" cy="205.5" r="5.5" fill="#FFC83D"/></g>' +
    '</g>' +

    /* neck + torso */
    '<rect class="c-skin c-neck" x="91" y="120" width="18" height="18" rx="6"/>' +
    '<path class="c-top c-torso" d="M64 156q0-24 24-24h24q24 0 24 24v42q0 14-14 14H78q-14 0-14-14z"/>' +

    /* outfit details */
    '<g class="o-shirt"><path class="c-line" d="M87 133l13 15 13-15"/><path class="c-line" d="M100 148v62"/>' +
      '<circle cx="100" cy="166" r="2.2" fill="#15151A"/><circle cx="100" cy="184" r="2.2" fill="#15151A"/>' +
      '<path class="c-line" d="M112 166h14v12h-14z"/></g>' +
    '<g class="o-tee"><path d="M85 133.500q15 15 30 0" fill="none" stroke="#3D5A4A" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M88 163q4-5 8 0t8 0 8 0" fill="none" stroke="#2B59FF" stroke-width="2.6" stroke-linecap="round"/></g>' +
    '<g class="o-denim"><path d="M89 133h22v77H89z" fill="#fff"/><path class="c-line" d="M89 133v77M111 133v77"/>' +
      '<path class="c-line" d="M89 133l11 13 11-13"/><path class="c-line" d="M70 170h13v10H70zM117 170h13v10h-13z"/></g>' +
    '<g class="o-grad"><path d="M80 134l20 38 20-38" fill="none" stroke="#FFC83D" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/></g>' +

    /* right arm (in front) + props */
    '<g class="c-arm c-arm-r">' +
      '<rect class="c-skin" x="121" y="140" width="18" height="62" rx="9"/>' +
      '<rect class="c-sleeve c-long" x="121" y="140" width="18" height="56" rx="9"/>' +
      '<rect class="c-sleeve c-short" x="119" y="138" width="22" height="27" rx="10"/>' +
      '<g class="p-box"><rect x="106" y="186" width="48" height="38" rx="4" fill="#D9A066"/><path class="c-line" d="M130 186v38M106 198h48"/></g>' +
      '<g class="p-laptop"><rect x="102" y="186" width="56" height="36" rx="5" fill="#E7ECF5"/><rect x="108" y="191" width="44" height="24" rx="2" fill="#2B59FF" stroke="none"/>' +
        '<path d="M113 209l8-8 6 5 10-10" fill="none" stroke="#FFC83D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g class="p-clipboard"><rect x="113" y="180" width="34" height="44" rx="4" fill="#fff"/><rect x="123" y="176" width="14" height="8" rx="3" fill="#FFC83D"/>' +
        '<path class="c-line" d="M120 195h20M120 204h20M120 213h12"/></g>' +
      '<g class="p-megaphone"><path d="M122 199l30-16v36l-30-12z" fill="#FFC83D"/><rect x="114" y="197" width="10" height="12" rx="3" fill="#fff"/></g>' +
      '<g class="p-camera"><rect x="114" y="194" width="32" height="22" rx="6" fill="#2B8CFF"/><circle cx="130" cy="205" r="6" fill="#15151A"/><circle cx="130" cy="205" r="2.2" fill="#8EC5FF" stroke="none"/></g>' +
      '<g class="p-phone"><rect x="119" y="182" width="22" height="38" rx="5" fill="#15151A"/><rect x="122" y="187" width="16" height="24" rx="2" fill="#FF4A1C" stroke="none"/><circle cx="130" cy="215.500" r="1.800" fill="#fff" stroke="none"/></g>' +
      '<circle class="c-skin" cx="130" cy="203" r="10.5"/>' +
    '</g>' +

    /* head */
    '<g class="c-head">' +
      '<circle class="c-skin" cx="51" cy="92" r="8.500"/><circle class="c-skin" cx="149" cy="92" r="8.500"/>' +
      '<ellipse class="c-skin" cx="100" cy="86" rx="50" ry="46"/>' +
      '<circle class="c-cheek" cx="67" cy="108" r="8"/><circle class="c-cheek" cx="133" cy="108" r="8"/>' +
      /* 7/3 side part: short side on the right, the long side sweeps up and over to the left */
      '<path class="c-hair c-hair-short" d="M126 49C137 44 148 48 152 57C155 66 155 78 152 88C150 78 146 70 138 66L129 63z"/>' +
      '<path class="c-hair c-hair-long" d="M129 63C128 56 129 49 132 44C128 33 117 26 102 25C84 24 66 28 55 38C47 45 44 53 45 60C44 62 43 63 42 64C44 66 46 67 47 67C46 75 47 82 49 88C51 78 54 71 58 66C59 72 62 76 67 79C67 73 70 68 75 65C76 71 79 75 84 77C84 71 88 66 94 63C95 66 96 68 98 69C100 64 104 60 110 58C117 57 124 59 129 63z"/>' +
      '<path class="c-hair-line" d="M124 41C112 32 90 31 70 38M120 50C106 43 86 43 68 50M114 56C100 53 86 57 78 66M100 58C93 60 89 64 88 68M64 56C60 60 58 64 58 66M139 53C145 56 149 63 150 72"/>' +
      '<g class="c-brows"><path class="c-line" d="M71 77q9-5 17-1M112 76q8-4 17 1"/></g>' +
      '<g class="c-eyes"><g class="c-pupils"><circle cx="80" cy="93" r="5.800"/><circle cx="120" cy="93" r="5.800"/>' +
        '<circle cx="82" cy="91" r="1.700" fill="#fff"/><circle cx="122" cy="91" r="1.700" fill="#fff"/></g></g>' +
      '<g class="c-dizzy"><path class="c-line" d="M74 87l12 12M86 87l-12 12M114 87l12 12M126 87l-12 12"/></g>' +
      '<g class="c-glasses"><rect x="61" y="79" width="35" height="27" rx="9"/><rect x="104" y="79" width="35" height="27" rx="9"/><path d="M96 90q4-3 8 0M61 88l-9-2M139 88l9-2"/></g>' +
      '<path class="m-smile c-line" d="M88 113q12 11 24 0"/>' +
      '<g class="m-grin"><path d="M85 111q15 21 30 0z" fill="#15151A"/><path d="M93 120q7 5 14 0-7-4-14 0z" fill="#FF7A8A" stroke="none"/></g>' +
      '<path class="m-think c-line" d="M94 116q7 2 14-3"/>' +
      '<ellipse class="m-wow" cx="100" cy="117" rx="6.500" ry="8" fill="#15151A"/>' +
      '<path class="m-dizzy c-line" d="M86 116q4-5 7 0t7 0 7 0 7 0"/>' +
      '<g class="o-grad"><path d="M38 40l62-23 62 23-62 23z" fill="#1D2A55"/><path class="c-line" d="M151 44v24" style="stroke:#FFC83D"/><circle cx="151" cy="72" r="5.500" fill="#FFC83D"/></g>' +
    '</g>';

  function chibi(o) {
    o = o || {};
    return '<svg class="chibi ' + (o.cls || '') + '" viewBox="0 0 200 280" data-outfit="' + (o.outfit || 'shirt') +
      '" data-mood="' + (o.mood || 'smile') + '" data-prop="' + (o.prop || '') + '" ' + (o.attrs || '') +
      (o.style ? ' style="' + o.style + '"' : '') + ' aria-hidden="true" focusable="false">' + BODY + '</svg>';
  }

  /* ---- flat cartoon scenes that mirror the real photographs ---- */
  var SIT = '--ll:58deg;--rl:-58deg;--la:26deg;--ra:-26deg;';
  var SCENES = {
    grass:
      '<rect width="300" height="400" fill="#5DB53E"/>' +
      '<ellipse cx="60" cy="70" rx="90" ry="34" fill="#6FC74E"/><ellipse cx="250" cy="170" rx="80" ry="28" fill="#6FC74E"/>' +
      '<ellipse cx="80" cy="350" rx="110" ry="30" fill="#4FA433"/>' +
      '<path d="M30 300l6-16 5 16M250 320l6-16 5 16M210 90l6-16 5 16M70 190l6-16 5 16" fill="none" stroke="#3C8C27" stroke-width="4" stroke-linecap="round"/>' +
      chibi({ outfit: 'tee', mood: 'grin', prop: 'camera', attrs: 'x="38" y="78" width="224" height="313"', style: SIT }),
    hoian:
      '<rect width="300" height="400" fill="#58B7F5"/>' +
      '<ellipse cx="70" cy="60" rx="42" ry="14" fill="#fff"/><ellipse cx="96" cy="50" rx="28" ry="12" fill="#fff"/>' +
      '<rect x="110" y="196" width="60" height="34" fill="#FFC83D"/><path d="M104 198l36-20 36 20z" fill="#D9622B"/>' +
      '<rect x="176" y="204" width="46" height="26" fill="#FFE39A"/><path d="M172 206l27-15 27 15z" fill="#C2542A"/>' +
      '<circle cx="34" cy="210" r="66" fill="#2E9E5B"/><circle cx="270" cy="150" r="80" fill="#2E9E5B"/><circle cx="238" cy="96" r="44" fill="#3BB56B"/>' +
      '<circle cx="50" cy="180" r="6" fill="#FF4A1C"/><circle cx="24" cy="226" r="6" fill="#FF4A1C"/><circle cx="76" cy="232" r="5" fill="#FF4A1C"/>' +
      '<rect y="330" width="300" height="70" fill="#C98A5E"/>' +
      '<rect y="262" width="300" height="20" fill="#E8C98A"/><rect y="318" width="300" height="14" fill="#E8C98A"/>' +
      '<g fill="#F3DCA8"><rect x="14" y="282" width="16" height="36" rx="8"/><rect x="52" y="282" width="16" height="36" rx="8"/><rect x="232" y="282" width="16" height="36" rx="8"/><rect x="270" y="282" width="16" height="36" rx="8"/></g>' +
      chibi({ outfit: 'denim', mood: 'smile', attrs: 'x="50" y="86" width="210" height="294"', style: SIT + '--hr:7deg;--ex:3px;--ey:2px;' }),
    night:
      '<rect width="300" height="400" fill="#0F2A1E"/>' +
      '<g fill="#17402D"><ellipse cx="40" cy="80" rx="70" ry="22" transform="rotate(-30 40 80)"/><ellipse cx="260" cy="60" rx="70" ry="20" transform="rotate(28 260 60)"/>' +
      '<ellipse cx="30" cy="240" rx="60" ry="18" transform="rotate(40 30 240)"/><ellipse cx="280" cy="300" rx="60" ry="18" transform="rotate(-40 280 300)"/></g>' +
      '<g fill="#1E5A3C"><ellipse cx="90" cy="40" rx="50" ry="14" transform="rotate(18 90 40)"/><ellipse cx="230" cy="350" rx="56" ry="15" transform="rotate(-18 230 350)"/><ellipse cx="50" cy="340" rx="56" ry="15" transform="rotate(24 50 340)"/></g>' +
      '<circle cx="250" cy="150" r="46" fill="#FFC83D" opacity=".16"/><circle cx="250" cy="150" r="24" fill="#FFC83D" opacity=".35"/><circle cx="250" cy="150" r="9" fill="#FFE9A8"/>' +
      '<rect x="246" y="158" width="8" height="70" fill="#7A4A2B"/>' +
      chibi({ outfit: 'shirt', mood: 'smile', attrs: 'x="30" y="82" width="220" height="308"', style: '--hr:-7deg;--ex:-4px;--ey:-3px;--la:10deg;--ra:-10deg;' }),
    grad:
      '<rect width="300" height="400" fill="#5DB53E"/>' +
      '<ellipse cx="240" cy="60" rx="90" ry="30" fill="#6FC74E"/><ellipse cx="60" cy="330" rx="100" ry="30" fill="#4FA433"/>' +
      '<g fill="#FFC83D"><path d="M44 70l5 13 13 5-13 5-5 13-5-13-13-5 13-5z"/><path d="M250 180l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M60 220l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>' +
      chibi({ outfit: 'grad', mood: 'grin', prop: 'diploma', attrs: 'x="38" y="70" width="224" height="313"', style: '--la:62deg;--ra:-140deg;' })
  };

  function scene(name) {
    return '<svg class="scene" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      (SCENES[name] || '') + '</svg>';
  }

  window.Chibi = { make: chibi, scene: scene };
})();
