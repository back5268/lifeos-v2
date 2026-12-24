import { Birds } from './Landscape'
const palettes = [
  ['#ffb36b', '#ffce97', '#f3a278', '#dc775c', '#925563'],
  ['#ffcd85', '#b8cfac', '#93b599', '#629384', '#366c69'],
  ['#ffbf8f', '#f6b799', '#e99987', '#d16d67', '#9e5360'],
  ['#ffc691', '#c6bdd9', '#a69fc8', '#857eb0', '#585781'],
]
export function Vignette({ i }: { i: number }) {
  const [sun, far, mid, near, ink] = palettes[i]
  return (
    <svg className="vignette" aria-hidden viewBox="0 0 250 116" preserveAspectRatio="none">
      <circle cx={i === 3 ? 218 : 184} cy={i === 2 ? 53 : 46} r="21" fill={sun} />
      <path
        fill="#fffbee"
        opacity=".9"
        d="M110 48q9 -8 18 -6 12 -17 28 -2 13 -2 22 6Z M190 28q10 -5 16 -4 11 -13 25 0l10 3Z"
      />
      <path fill={far} d="M23 116Q73 100 109 82T155 61Q173 58 185 68L220 37Q237 23 255 32V119Z" />
      <path fill={mid} d="M0 116Q51 112 90 95T175 80Q194 80 218 62T253 51V118Z" />
      <path fill={near} d="M21 116Q62 109 94 111T165 94Q193 76 214 81T255 68V120Z" />
      {i === 1 && (
        <g>
          <path fill="#fff1d4" d="M157 90V70L173 57 196 71V83Z" />
          <path fill="#bf6c51" d="M152 73L172 55H188L202 72H181L172 61 160 73Z" />
          <path fill={ink} d="M165 88V77H172V87M186 76H191V81H186Z" />
        </g>
      )}
      {i === 2 && (
        <g>
          <path fill={mid} d="M71 103Q128 83 175 80H250V116H62Z" />
          <path fill="#ffe4ce" d="M125 99l70 -5 -45 6M157 86h48l-13 2" />
          <path fill="#fff5dc" d="M206 51V83H179ZM210 57L226 83H210Z" />
          <path fill={ink} d="M176 85H228L218 93H185Z" />
          <path stroke={ink} d="M208 48V87" />
        </g>
      )}
      {i < 2 &&
        [0, 1, 2, 3].map((j) => (
          <g
            key={j}
            transform={`translate(${196 + j * 16} ${88 - j * 3}) scale(${[0.58, 0.96, 0.73, 1.34][j]})`}
          >
            <path fill={ink} d="M0 -43L-7 -22H-4L-11 -11H-7L-14 0H14L7 -11H11L5 -22H8Z" />
            <path stroke={ink} strokeWidth="2" d="M0 -4V12" />
          </g>
        ))}
      {i === 3 && (
        <g transform="translate(169 19)">
          <path fill={near} d="M-5 44C-9 37 -23 26 -21 17A21 21 0 0 1 21 17Q22 26 6 44Z" />
          <path fill="#fff1d9" d="M-3 44C-21 -1 -3 -1 0 -1S19 1 4 44Z" />
          <path fill="#e59089" d="M-1 44Q-7 9 0 -1Q7 9 2 44Z" />
          <path fill={ink} d="M-4 48H5L3 55H-2Z" />
        </g>
      )}
      <path fill={ink} d="M112 117Q155 110 180 100T222 91L255 81V118Z" />
      <g transform="translate(70 1) scale(.48)">
        <Birds x={i === 3 ? 130 : 166} y={48} c={ink} />
      </g>
    </svg>
  )
}
