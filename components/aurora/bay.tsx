import { useId, type CSSProperties } from "react";
import type { Scene } from "@/lib/aurora/engine";
import s from "./studio.module.css";

function Pines({ x, y, n, scale = 1 }: { x: number; y: number; n: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          transform={`translate(${i * 16} 0) scale(${0.5 + ((i * 33) % 71) / 90})`}
          d="M0 -70L-11 -40H-6L-18 -18H-11L-22 0H22L11 -18H18L6 -40H11Z"
        />
      ))}
    </g>
  );
}

// Each instance has its own paint servers so the saved projects can share a page.
export function Bay({ scene, storm = false }: { scene: Scene; storm?: boolean }) {
  const id = useId().replaceAll(":", "");
  const paint = (key: string) => `url(#${id}${key})`;
  return (
    <svg
      viewBox="0 0 760 480"
      aria-hidden="true"
      className={s.bay}
      style={
        {
          "--light": scene.light,
          "--power": scene.power,
          "--range": String(scene.range) + "px",
          "--fog": scene.fog,
          "--ship": String(scene.ship) + "px",
        } as CSSProperties
      }
    >
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#101336" />
          <stop offset=".42" stopColor={storm ? "#483968" : "#255680"} />
          <stop offset=".7" stopColor={storm ? "#de736f" : "#f79581"} />
        </linearGradient>
        <linearGradient id={id + "sea"} x2="0" y2="1">
          <stop stopColor="#759ab7" />
          <stop offset=".12" stopColor="#416f91" />
          <stop offset=".52" stopColor="#1d4164" />
          <stop offset="1" stopColor="#0a1937" />
        </linearGradient>
        <linearGradient id={id + "veil"} x2=".27" y2="1">
          <stop stopColor="#63ffe3" stopOpacity="0" />
          <stop offset=".75" stopColor="#52f4da" stopOpacity=".5" />
          <stop offset="1" stopColor="#b7ffb1" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#fff" />
          <stop offset=".18" stopColor="var(--light)" />
          <stop offset="1" stopColor="var(--light)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "halo"}>
          <stop stopColor="#fffbd2" stopOpacity=".6" />
          <stop offset="1" stopColor="#f7a9ac" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "wall"}>
          <stop stopColor="#ffdaaa" />
          <stop offset=".48" stopColor="#ece1d7" />
          <stop offset=".5" stopColor="#a9afc6" />
          <stop offset="1" stopColor="#555881" />
        </linearGradient>
      </defs>
      <rect width="760" height="480" fill={paint("sky")} />
      <g className={s.aurora} opacity={storm ? 0.3 : 0.85}>
        <path fill={paint("veil")} d="M-40 -130H800V40C540 -45 430 180 287 133S97 95 -40 201Z" />
        <path fill={paint("veil")} d="M-40 -63H800V5C587 -91 400 147 265 106S81 92 -40 175Z" />
      </g>
      {Array.from({ length: 54 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 137) % 760}
          cy={(i * i * 23) % 213}
          r={i % 4 === 0 ? 1.5 : 0.75}
          fill="#f1fdff"
          opacity={0.4 + (i % 6) / 10}
        />
      ))}
      <circle cx="176" cy="124" r="122" fill={paint("halo")} />
      <circle cx="176" cy="124" r="36" fill="#ffe6bc" />
      <path
        fill="#ffe2c9"
        opacity=".32"
        d="M0 141Q35 128 98 135Q118 119 146 135L256 144H0M228 224L360 211L395 200L449 218L543 224Z"
      />
      <path
        fill="#706d98"
        d="M0 215L130 269L245 195L280 229L303 216L384 279L497 204L640 268L760 160V340H0Z"
      />
      <path
        fill="#ffc4b1"
        d="M189 231L245 195L280 229L245 211L236 222L234 214ZM438 243L497 204L531 219L492 214Z"
      />
      <path
        fill="#394976"
        d="M0 167L153 283L202 258L328 301L412 255L500 285L653 226L760 262V349H0Z"
      />
      <path
        fill="#222c52"
        d="M0 236L130 308L210 319L236 332H0ZM300 332L329 311L380 306L450 280L760 252V342Z"
      />
      <g fill="#222c52">
        <Pines x={0} y={310} n={15} scale={0.52} />
        <Pines x={355} y={313} n={22} scale={0.42} />
      </g>
      <rect y="332" width="760" height="148" fill={paint("sea")} />
      {Array.from({ length: 42 }, (_, i) => (
        <path
          key={i}
          d={`M${(i * 133) % 760} ${335 + ((i * i * 9) % 142)}h${9 + (i % 7) * 8}`}
          stroke="#72e3ed"
          strokeOpacity=".31"
          strokeWidth={1 + (i % 2)}
          strokeLinecap="round"
        />
      ))}
      <g stroke="#ffd6a5" opacity=".62" strokeLinecap="round">
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            d={`M${130 + ((i * 23) % 63)} ${338 + i * 6}h${60 - i * 3}`}
            strokeWidth={3}
          />
        ))}
      </g>
      <g fill="#101f40">
        <path d="M420 361L469 306L515 293L599 300L658 277L760 257V367Z" />
        <Pines x={636} y={303} n={11} scale={1.1} />
        <Pines x={458} y={329} n={6} scale={0.65} />
      </g>
      <path fill="#4d4965" d="M418 360L474 309L540 287L640 303L560 308L527 349L503 326L475 356Z" />
      <path fill="#222341" d="M555 335L615 289L716 310L760 283V379L637 352Z" />
      <path fill="#eb9877" d="M463 319L520 286L599 284L643 304L566 295L512 301Z" />
      <path fill={paint("wall")} d="M534 289L551 158H590L609 289Z" />
      <path fill="#e55d4d" d="M547 189H594L598 217H544ZM540 244H602L606 268H537Z" />
      <path fill="#302c59" opacity=".45" d="M571 158H590L609 289H571Z" />
      <path
        fill="#191d40"
        d="M554 289V274Q561 263 568 274V289ZM557 227h8v11h-8ZM560 171h7v11h-7Z"
      />
      <path d="M538 154H604L596 166H546Z M547 119H595V154H547Z" fill="#181c39" />
      <path d="M541 119L571 95L601 119Z" fill="#fc7652" />
      <path d="M571 95L601 119H578Z" fill="#99364b" />
      <path
        d="M571 96V76M536 155V141H605V155M543 141V155M598 141V155"
        stroke="#161a39"
        strokeWidth="3"
        fill="none"
      />
      <circle cx="571" cy="77" r="4" fill="#ffe69f" />
      <g opacity="var(--power)">
        <svg x="0" y="66" width="560" height="139" viewBox="0 0 560 139">
          <foreignObject x="0" y="0" width="560" height="139">
            <div className={s.beam} />
          </foreignObject>
        </svg>
        <rect x="552" y="124" width="38" height="26" fill="var(--light)" />
        <circle cx="570" cy="137" r="55" fill={paint("glow")} />
        <path
          stroke="var(--light)"
          strokeOpacity=".6"
          strokeWidth="4"
          d="M529 370h71m-45 8h41m-57 10h44m-15 8h32m-51 11h14"
        />
      </g>
      <path fill="#ffc991" d="M603 298V266L626 243L650 268V298Z" />
      <path fill="#ad4d4a" d="M597 269L626 239H664L690 269H650L626 248L605 269Z" />
      <path fill="#302e51" d="M650 269H684V298H650ZM620 298V278H632V298Z" />
      <path fill="#ffd37a" d="M655 276h8v10h-8Zm15 0h8v10h-8Z" />
      <g style={{ transform: "translateX(var(--ship))" }} className={s.ship}>
        <g className={s.bob}>
          <path d="M57 387H147L130 404H74Z" fill="#101832" />
          <path d="M58 387H147L141 393H64Z" fill="#ff8058" />
          <path d="M101 315V388" stroke="#192443" strokeWidth="4" />
          <path fill="#fff0cb" d="M95 328L95 381H63Q67 354 95 328" />
          <path fill="#eb967b" d="M106 341L106 381H138Z" />
          <path fill="var(--light)" d="M102 315L126 321L102 327Z" />
          <path d="M42 406h84m-65 6h44" stroke="#a3dded" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
      <g opacity="var(--fog)" fill="#ceddfa">
        <path d="M0 172Q194 224 369 196T760 186V388H0Z" opacity=".52" />
        <path d="M0 247Q369 334 760 220V431H0Z" opacity=".56" />
      </g>
      {storm && (
        <>
          <g className={s.bob} transform="translate(0 0)">
            <path
              fill="#ffd07c"
              d="M319 131L297 182H315L299 222L355 160H331L346 131ZM417 122L402 167H416L406 190L450 149H432L442 122Z"
            />
            <path
              fill="#252044"
              stroke="#a482d0"
              strokeWidth="3"
              d="M290 148C244 148 229 84 289 78C282 37 333 12 361 48C404 -4 475 44 455 85C515 88 496 148 461 148Z"
            />
            <path
              fill="#514077"
              d="M253 107Q255 81 297 84Q289 40 336 40Q312 49 316 96Q277 88 253 107M369 54Q425 0 451 61Q420 36 369 54"
            />
            <path fill="#ffbf77" d="M302 83L351 102Q318 134 302 83M430 83L381 102Q414 134 430 83" />
            <path
              d="M349 131Q366 116 383 131"
              fill="none"
              stroke="#ff957c"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <g className={s.rain} stroke="#e5f8ff" opacity=".35">
            {Array.from({ length: 66 }, (_, i) => (
              <path key={i} d={`M${(i * 121) % 790} ${(i * 89) % 480}l-7 19`} />
            ))}
          </g>
        </>
      )}
      <path
        fill="#0b162e"
        d="M0 407L42 420L95 455L198 480H0ZM500 480L600 435L699 421L760 369V480Z"
      />
      <g fill="#0b162e">
        <Pines x={-20} y={448} n={5} scale={1.3} />
        <Pines x={657} y={445} n={8} scale={1.1} />
      </g>
    </svg>
  );
}

export function Robot({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 104 100" aria-hidden="true" className={s.robot}>
      <ellipse cx="52" cy="94" rx="22" ry="4" fill="#080e29" opacity=".3" />
      <g className={s.bob}>
        {level >= 2 && (
          <path
            d="M31 67L2 45L9 71L26 82M73 67L102 45L95 71L78 82"
            fill="#ffac64"
            stroke="#c67549"
            strokeWidth="3"
          />
        )}
        <path d="M52 23V9" stroke="#789bbd" strokeWidth="4" />
        <circle cx="52" cy="9" r="6" fill="#57f6cd" />
        <rect x="31" y="55" width="42" height="33" rx="16" fill="#8badce" />
        <rect x="33" y="57" width="38" height="25" rx="12" fill="#edf8fa" />
        <path d="M46 73H58" stroke="#fa7447" strokeWidth="5" strokeLinecap="round" />
        <rect x="12" y="20" width="80" height="48" rx="21" fill="#96b1cc" />
        <rect x="13" y="17" width="78" height="46" rx="20" fill="#e2f3ff" />
        <rect x="21" y="25" width="62" height="33" rx="15" fill="#142344" />
        <path
          d="M38 39V45M66 39V45M48 46Q52 50 56 46"
          fill="none"
          stroke="#66f7d6"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {level >= 3 && <path d="M17 25L10 5L23 12L30 1L35 14L48 10L41 25Z" fill="#ffd269" />}
      </g>
    </svg>
  );
}
