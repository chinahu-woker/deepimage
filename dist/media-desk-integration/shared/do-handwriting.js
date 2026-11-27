// One drawing and timeline for plugin, inline and application boot loading.
export function createDoHandwriting(React) {
  const h = React.createElement
  return function DoHandwriting({ label, compact = false, still = false, dots = false }) {
        const clip = 'dop-do-' + React.useId().replace(/:/g, '')
        return h('span', { className: 'dop-auth-loading' + (compact ? ' is-compact' : '') + (still ? ' is-still' : ''), role: still ? undefined : 'status' },
          h('style', null, `
            .dop-auth-loading{display:inline-flex;align-items:center;gap:14px;color:inherit;font-size:13px;line-height:20px}
            .dop-do-mark{display:block;flex:none;width:96px;height:51px;overflow:visible;animation:dop-do-loop 2.4s linear infinite}
            .dop-do-mark path[data-stroke]{stroke-dasharray:1;stroke-dashoffset:1;animation-duration:2.4s;animation-timing-function:linear;animation-iteration-count:infinite}
            .dop-do-mark [data-stroke=d]{animation-name:dop-do-d}
            .dop-do-mark [data-stroke=join]{animation-name:dop-do-join}
            .dop-do-mark [data-stroke=o]{animation-name:dop-do-o}
            .dop-do-mark circle{transform-box:fill-box;transform-origin:center;animation:dop-do-dot 2.4s ease-out infinite}
            .dop-auth-loading.is-compact{gap:8px;font-size:12px}
            .dop-auth-loading.is-compact svg{width:38px;height:20px}
            .dop-do-mark.has-dots{width:140px;animation:none}
            .dop-auth-loading.is-compact svg.has-dots{width:56px}
            .dop-do-mark.has-dots path[data-stroke]{animation:none;stroke-dashoffset:0}
            .dop-do-mark.has-dots circle{animation:none;transform:none}
            .dop-do-mark.has-dots circle[data-progress-dot]{animation:dop-do-progress 1.2s ease-in-out infinite}
            .dop-do-mark.has-dots circle[data-progress-dot="2"]{animation-delay:.2s}
            .dop-do-mark.has-dots circle[data-progress-dot="3"]{animation-delay:.4s}
            .dop-auth-loading.is-still svg,.dop-auth-loading.is-still path[data-stroke],.dop-auth-loading.is-still circle,.dop-auth-loading.is-still .dop-do-mark.has-dots circle[data-progress-dot]{animation:none;opacity:1;stroke-dashoffset:0;transform:none}
            @keyframes dop-do-d{0%{stroke-dashoffset:1}40%,100%{stroke-dashoffset:0}}
            @keyframes dop-do-join{0%,36%{stroke-dashoffset:1}47%,100%{stroke-dashoffset:0}}
            @keyframes dop-do-o{0%,46%{stroke-dashoffset:1}65%,100%{stroke-dashoffset:0}}
            @keyframes dop-do-dot{0%,61%{transform:scale(0)}73%,100%{transform:scale(1)}}
            @keyframes dop-do-loop{0%,88%{opacity:1}100%{opacity:0}}
            @keyframes dop-do-progress{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-5px)}}
            @media(prefers-reduced-motion:reduce){.dop-do-mark,.dop-do-mark path[data-stroke],.dop-do-mark circle,.dop-do-mark.has-dots circle[data-progress-dot]{animation:none;opacity:1;stroke-dashoffset:0;transform:none}}
          `),
          h('svg', { className: 'dop-do-mark' + (dots ? ' has-dots' : ''), viewBox: dots ? '0 0 210 76' : '0 0 144 76', 'aria-hidden': true, focusable: false },
            h('defs', null, h('clipPath', { id: clip }, h('path', { clipRule: 'evenodd', d: 'M6 7H30C52 7 64 18 64 37C64 43 63 47 61 51C66 54 69 54 73 52C72 50 72 47 72 44C72 31 82 21 96 21C111 21 120 31 120 45C120 58 110 69 95 69C88 69 82 67 78 63C69 68 60 67 53 62C47 66 39 68 29 68H6Z M21 20V55H30C42 55 49 49 49 37C49 25 42 20 30 20Z M96 34C90 34 86 38 86 45C86 52 90 56 96 56C102 56 106 52 106 45C106 38 102 34 96 34Z' }))),
            h('g', { clipPath: `url(#${clip})`, fill: 'none', stroke: 'currentColor', strokeWidth: 19, strokeLinecap: 'round', strokeLinejoin: 'round' },
              h('path', { 'data-stroke': 'd', pathLength: 1, d: 'M13 60V13H31C65 13 70 60 32 62H13' }),
              h('path', { 'data-stroke': 'join', pathLength: 1, d: 'M46 57Q67 67 81 55' }),
              h('path', { 'data-stroke': 'o', pathLength: 1, d: 'M81 53C70 21 112 17 113 44C114 68 84 68 80 49' })),
            h('circle', { cx: 132, cy: 61, r: 8, fill: 'currentColor' }),
            ...(dots ? [1, 2, 3].map(index => h('circle', { key: index, 'data-progress-dot': index, cx: 132 + index * 22, cy: 61, r: 5, fill: 'currentColor' })) : [])),
          h('span', null, label))
      }
}
