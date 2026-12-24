import { memo, useId } from 'react'
import type { Settings } from '../database/schema'

export function phase(hour: number, mode: Settings['mode']) {
  if (mode !== 'Tự động') return mode
  return hour < 5 || hour >= 19
    ? 'Ban đêm'
    : hour < 11
      ? 'Bình minh'
      : hour < 17
        ? 'Ban ngày'
        : 'Hoàng hôn'
}
// sky, horizon, light, peaks, shadow, foothills, distant woods, woods, lake, shore, firs, snow
const tones = {
  'Bình minh': [
    '#ffb298',
    '#ffdfb6',
    '#fff6ce',
    '#ed9880',
    '#cd7e7b',
    '#9e8692',
    '#718397',
    '#415b72',
    '#91bcc0',
    '#374662',
    '#222f4a',
    '#ffe5c8',
  ],
  'Ban ngày': [
    '#95c8dc',
    '#ffe6c3',
    '#fff4c5',
    '#eda183',
    '#c7867e',
    '#92a2b2',
    '#6a9595',
    '#396673',
    '#85bdc5',
    '#354e63',
    '#233750',
    '#fff1d7',
  ],
  'Hoàng hôn': [
    '#d48495',
    '#ffbb86',
    '#fff3b5',
    '#e87060',
    '#b95262',
    '#906182',
    '#625479',
    '#473f64',
    '#b494a5',
    '#353253',
    '#252740',
    '#ffc499',
  ],
  'Ban đêm': [
    '#343962',
    '#b2adc9',
    '#fff0ca',
    '#8381a9',
    '#545b8f',
    '#505986',
    '#354673',
    '#293961',
    '#687fa7',
    '#202c50',
    '#151e39',
    '#c6cae0',
  ],
}
export type Light = keyof typeof tones
function Fir({ x, y, h, c }: { x: number; y: number; h: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y - h}) scale(${h / 100})`} fill={c}>
      <path d="M0 0 1.2 33 2 100H-1L-.6 24Z" />
      {Array.from({ length: 13 }, (_, i) => {
        const w = 2 + i * 1.18 + Math.sin(i * 7 + x) * 2.1
        return (
          <path
            key={i}
            transform={`translate(0 ${i * 5.8 + 2}) scale(${w / 15} ${0.53 + i * 0.054})`}
            d="M0 -2Q-3 8 -13 13L-9 13 -16 17Q-8 16 -4 13L-6 16 -.5 13 4 16 3 13Q9 17 16 17L12 14 17 15Q6 10 4 6L7 7Z"
          />
        )
      })}
    </g>
  )
}
const random = (i: number) => Math.abs(Math.sin(293.45 * i + 9) * 4375) % 1
function Wood({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) {
  return (
    <path
      fill={c}
      d={Array.from({ length: Math.ceil(w / 4) }, (_, i) => {
        const height = (0.35 + random(i) * 0.68) * h
        return 'M' + (x + i * 4) + ' ' + y + 'l4 -' + height + ' 4 ' + height + 'Z'
      }).join('')}
    />
  )
}
export function Birds({ x = 658, y = 85, c = '#394560' }: { x?: number; y?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="birds" fill="none" stroke={c} strokeLinecap="round" strokeWidth="2.5">
        <path d="M-10 0Q-3 0 0 6Q2 -2 11 -4M21 -17Q26 -17 28 -14Q30 -20 36 -20M-34 15Q-29 15 -27 18Q-25 13 -20 13" />
      </g>
    </g>
  )
}
function Traveler() {
  return (
    <g transform="translate(943 244)">
      <path fill="#1c263c" d="M-1 5Q-24 -7 -29 -2L-44 26 -35 29 -21 9 -8 22H13L17 6Z" />
      <path fill="#28324b" d="M-23 3Q-31 3 -34 12L-38 32 -32 33 -24 14Q-10 22 7 18L6 7Z" />
      <path fill="#20293c" d="M-9 -24Q-15 -38 -4 -41Q6 -43 7 -34L4 -21Z" />
      <path fill="#f69a68" d="M-12 -33L-11 -26 -7 -24 -7 -18 0 -19 1 -31Z" />
      <path
        fill="#e85639"
        d="M-6 -23Q-14 -22 -19 -8L-27 -5 -24 2 -14 -1 -13 9Q1 15 15 10L12 -16 1 -24Z"
      />
      <path fill="#ff9860" d="M-10 -23L-15 -21 -23 -8 -32 -5 -30 0 -18 -3 -9 -14Z" />
      <path fill="#ffbb77" d="M-13 -32Q-14 -44 -4 -44Q6 -44 8 -35L-1 -34Z" />
      <path fill="#e97143" d="M-20 -32Q-11 -36 8 -36L10 -33 -12 -30Z" />
      <path fill="#30364a" d="M-4 -19Q-11 -21 -13 -12L-13 0 -10 -4 -9 -14 -4 -16Z" />
      <rect x="-5" y="-17" width="22" height="27" rx="7" fill="#743f39" />
      <rect x="-3" y="-14" width="20" height="23" rx="6" fill="#b5583b" />
      <path fill="#ea8851" d="M0 -13H16V-6L9 -4 0 -6Z" />
      <path fill="#ffca83" d="M7 -8H10V-3H7Z" />
      <path fill="#804133" d="M0 0H15V6H0Z" />
    </g>
  )
}
export const Landscape = memo(function Landscape({
  light,
  scene = 0,
}: {
  light: Light
  scene?: number
}) {
  const id = useId(),
    url = (key: string) => 'url(#' + id + key + ')'
  const [sky, air, sun, peak, shade, hill, back, wood, lake, shore, ink, snow] = tones[light]
  const night = light === 'Ban đêm',
    sy = light === 'Hoàng hôn' ? 144 : light === 'Bình minh' ? 109 : 91
  return (
    <svg aria-hidden className="scene" viewBox="0 0 1200 320" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".61" stopColor={air} />
        </linearGradient>
        <linearGradient id={id + 'lake'} x2=".1" y2="1">
          <stop stopColor={air} />
          <stop offset=".53" stopColor={lake} />
          <stop offset="1" stopColor={back} />
        </linearGradient>
        <linearGradient id={id + 'fade'}>
          <stop stopColor={night ? '#2d3559' : light === 'Ban ngày' ? '#f7edda' : '#ffe5cc'} />
          <stop
            offset=".33"
            stopColor={night ? '#2d3559' : light === 'Ban ngày' ? '#faedd9' : '#ffe5cc'}
            stopOpacity=".98"
          />
          <stop offset=".6" stopColor={night ? '#40466f' : '#ffdfc2'} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={url('sky')} d="M0 0H1200V320H0Z" />
      {night && (
        <g fill={sun}>
          {Array.from({ length: 52 }, (_, i) => (
            <circle
              key={i}
              className={i % 2 ? 'star' : ''}
              cx={405 + random(i) * 780}
              cy={random(i + 71) * 129}
              r={0.6 + random(i + 25) * 1.1}
            />
          ))}
        </g>
      )}
      <circle cx="760" cy={sy} r="78" fill={sun} opacity=".12" />
      <circle cx="760" cy={sy} r="56" fill={sun} />
      <g className="clouds" fill={night ? '#ded8eb' : '#fff5dc'} opacity={night ? 0.22 : 0.72}>
        <path d="M386 87q8 -8 29 -8 14 -19 44 -14 33 -43 74 -4 30 -5 41 13 29 0 36 8L529 84Z M826 63q12 -11 29 -10 9 -12 26 -11 30 -36 58 -3 28 0 34 15 26 0 36 5Z M1050 25q10 -8 20 -8 30 -37 59 -7 19 -2 28 9Z M624 116q15 -7 40 -6 30 -18 50 -2l63 3Z" />
        <path d="M549 97h85l-35 3zM820 74h77l-76 2zM694 42h-73l50 -3zM953 91h120l-60 -4Z" />
      </g>
      {!night && <Birds />}
      <g className="distant">
        <path
          fill={peak}
          opacity=".62"
          d="M345 183L454 113 480 126 523 105 555 119 596 123 641 148 678 142 711 166 734 161 770 173 810 146 914 170V214H321Z"
        />
        <path
          fill={peak}
          d="M694 187L762 169 805 140 837 131 870 102 887 103 914 76 933 90 942 89 1006 129 1056 119 1150 184V226H698Z"
        />
        <path
          fill={shade}
          d="M914 76L891 121 907 117 878 151 831 178 895 160 919 136 980 174 1060 140 966 105 941 89 932 90Z"
        />
        <path
          fill={snow}
          d="M831 137L869 101 886 102 914 75 934 89 943 88 977 111 945 101 955 115 926 96 919 101 914 86 894 113 897 102 873 120 880 109 870 108Z"
        />
        <path
          fill={hill}
          d="M822 192Q888 183 931 149T1013 108L1057 74 1077 86 1112 71 1200 80V219H811Z M269 159L413 81 463 92 497 118 543 126 601 159 635 164 728 198V210H269Z"
        />
        <path
          fill={back}
          d="M237 117Q417 58 573 164Q594 175 620 177T735 208H237Z M798 209Q871 183 893 179T988 138Q1074 134 1101 98L1205 68V219Z"
        />
      </g>
      <Wood x={433} y={203} w={237} h={27} c={back} />
      <Wood x={871} y={197} w={320} h={30} c={back} />
      <path fill={url('lake')} d="M0 203H1200V320H0Z" />
      <path
        fill={wood}
        d="M80 140L429 144Q505 173 540 180T709 212Q669 219 546 219L607 230 30 239Z M827 210Q926 195 983 166T1220 129V230L907 222 968 215Z"
      />
      <Wood x={463} y={205} w={148} h={43} c={wood} />
      <Wood x={931} y={205} w={235} h={50} c={wood} />
      <path
        fill={wood}
        opacity=".32"
        d="M471 219H654L585 223 651 227 549 259Z M887 218H1142V254L991 248 942 235 967 230Z"
      />
      <g className="ripples" fill={sun}>
        {Array.from({ length: 36 }, (_, i) => (
          <rect
            key={i}
            x={757 + (random(i) - 0.8) * (43 + i * 1.2)}
            y={205 + i * 2.9}
            width={random(i + 1) * (40 + i)}
            height={i % 3 ? 1.6 : 3}
            rx="2"
            opacity={1 - i * 0.019}
          />
        ))}
        <path d="M575 241l100 -1 -13 2zM703 229h-59l49 -2zM813 237l108 -2 -83 4zM625 266h90l-56 3zM500 253h80l-20 2z" />
      </g>
      <path fill={url('fade')} d="M0 0H1200V320H0Z" />
      <g className="near">
        <path fill={shore} d="M1205 139Q1090 146 1039 205T921 246L984 252 1205 249Z" />
        {[109, 84, 157, 125, 90, 176, 141].map((h, i) => (
          <Fir key={i} x={1004 + i * 28} y={248 - i * 5} h={h} c={shore} />
        ))}
        <path fill={shore} d="M295 325Q351 300 403 299T541 270Q610 261 678 293L797 322Z" />
        {[56, 91, 61, 113, 43, 52, 30].map((h, i) => (
          <Fir key={i} x={457 + i * 25} y={290 - i * 2} h={h} c={shore} />
        ))}
        <path
          fill={ink}
          d="M415 323Q524 262 599 292L691 307Q767 319 820 296L862 276 911 268 981 257 1051 226Q1145 181 1210 172V323Z"
        />
        <path fill={shore} d="M855 287L881 266 928 256 974 252 992 262 976 287 903 298Z" />
        <path fill={night ? back : hill} d="M855 285L881 266 928 256 971 253 989 261 921 264Z" />
        <path fill={ink} d="M877 289L919 275 957 270 906 293 940 290 1016 260 1000 314Z" />
        <Fir x={1067} y={252} h={196} c={ink} />
        <Fir x={1144} y={248} h={242} c={ink} />
        <Fir x={1188} y={249} h={178} c={ink} />
        <Fir x={514} y={309} h={83} c={ink} />
        <Fir x={554} y={306} h={59} c={ink} />
        {scene === 0 && <Traveler />}
        {scene === 1 && (
          <g>
            <path
              fill="#709680"
              d="M497 325Q635 282 731 290T904 253Q989 244 1032 233T1210 219V325Z"
            />
            <path
              fill="#f8d299"
              d="M676 322Q897 249 996 251Q1077 249 1083 235Q1118 211 1210 213V222Q1112 218 1095 243T992 266Q878 269 769 323Z"
            />
            <path fill="#365a59" d="M809 322Q954 276 1039 276T1210 241V323Z" />
            <Fir x={1125} y={292} h={106} c={ink} />
            <Fir x={1155} y={303} h={87} c={ink} />
            <g transform="translate(919 235)" fill="none" stroke={ink} strokeWidth="3">
              <circle cy="12" r="14" />
              <circle cx="38" cy="12" r="14" />
              <path stroke="#e26846" d="M0 12L12 -5 20 12H0M20 12L34 -5H12L10 -9M38 12L32 -12H38" />
              <path strokeWidth="6" d="M20 12L10 -4 16 -21 32 -12" />
              <path stroke="#ff9162" strokeWidth="12" d="M10 -8L19 -22" />
              <circle fill={ink} cx="23" cy="-29" r="5" />
            </g>
          </g>
        )}
        {scene === 2 && (
          <g>
            <path fill="#a5b797" d="M500 321Q601 212 771 232Q904 250 992 222T1205 185V321Z" />
            <path fill="#769781" d="M612 322Q841 212 981 256T1207 226V322Z" />
            <path fill="#4b746b" d="M810 322Q955 249 1030 225T1207 228V322Z" />
            <path
              fill="#f7cd95"
              d="M918 252Q763 270 889 281Q985 295 740 324H855Q1011 283 894 276Q806 273 924 255Z"
            />
            <g transform="translate(905 192)">
              <path fill="#96443a" d="M47 8V-10H56V12Z" />
              <path
                stroke="#fff6db"
                strokeWidth="6"
                opacity=".65"
                fill="none"
                strokeLinecap="round"
                d="M52 -19Q44 -29 66 -33T73 -49"
              />
              <path fill="#ffebc7" d="M0 69V21L23 0 73 29V58Z" />
              <path fill="#c16452" d="M-7 30L22 -3H60L83 26H40L22 6 2 31Z" />
              <path fill={ink} d="M13 66V36H27V63M47 37H60V49H47Z" />
              <path fill="#f2b57e" d="M50 39H54V46H50M56 39H59V46H56Z" />
            </g>
            <Fir x={1002} y={255} h={87} c="#344d53" />
            <Fir x={1028} y={247} h={112} c="#344d53" />
            <path fill="#30495a" d="M901 324Q1024 268 1092 253T1210 239V324Z" />
            <Fir x={1146} y={310} h={174} c={ink} />
            <Fir x={1105} y={303} h={116} c={ink} />
          </g>
        )}
        {scene === 3 && (
          <g>
            <path
              fill="#68557a"
              d="M560 325L735 229 792 193 815 191 843 166 880 149 915 159 937 180 974 200 1013 247 1127 323Z"
            />
            <path
              fill="#433860"
              d="M609 322L761 240 784 243 880 149 915 159 937 180 974 200 1110 325Z"
            />
            <path
              fill="#f4ada0"
              d="M660 320Q912 264 839 253T890 225Q958 201 840 209Q778 205 883 163Q811 199 839 201Q986 194 905 228Q799 246 844 246Q949 260 734 323Z"
            />
            <path
              fill={ink}
              d="M416 323L544 292 606 295 669 323ZM845 323L997 277 1065 217 1210 189V323Z"
            />
            <Fir x={1087} y={283} h={152} c={ink} />
            <Fir x={1038} y={302} h={134} c={ink} />
            <g transform="translate(914 78)">
              <path stroke={ink} strokeWidth="3" d="M0 0V-57" />
              <path fill="#f56145" d="M0 -56Q14 -61 37 -51L26 -44 39 -34Q17 -44 0 -36Z" />
            </g>
          </g>
        )}
      </g>
    </svg>
  )
})
