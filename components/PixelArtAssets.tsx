import { defineComponent } from "vue";

/**
 * Self-contained cozy pixel-art lighthouse and cottage SVG.
 * Uses pure integer grid coordinates (128x112) with `shape-rendering="crispEdges"`.
 */
export const PixelLighthouseSprite = defineComponent({
  name: "PixelLighthouseSprite",
  props: {
    isNight: { type: Boolean, required: true },
    flareIntensity: { type: Number, default: 0 },
    isHovered: { type: Boolean, default: false },
    flagFrame: { type: Number, default: 0 },
  },
  setup(props) {
    return () => {
      const windowFill = props.isNight ? "#ffe074" : "#567584";
      const lanternFill = props.isNight ? "#fff4b8" : "#d8edf3";
      const wallLight = props.isNight ? "#c8c2d6" : "#fdf7e7";
      const wallShade = props.isNight ? "#938ca8" : "#e3d6bd";
      const roofMain = props.isNight ? "#7c4b52" : "#cf6646";
      const roofShade = props.isNight ? "#5d353c" : "#a84c32";
      const railColor = props.isNight ? "#1a1829" : "#3a3430";
      const stoneLight = props.isNight ? "#48515c" : "#898f7f";
      const stoneDark = props.isNight ? "#2c343d" : "#676e60";
      const showFlare = props.isNight && props.flareIntensity > 0.18;

      return (
        <svg
          viewBox="0 0 128 112"
          class="pixel-art h-full w-full select-none"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          {/* Rocky knoll base */}
          <rect x="20" y="96" width="88" height="16" fill={stoneDark} />
          <rect x="24" y="92" width="80" height="8" fill={stoneLight} />
          <rect
            x="28"
            y="88"
            width="70"
            height="6"
            fill={props.isNight ? "#273b3a" : "#7ba35e"}
          />
          <rect
            x="34"
            y="85"
            width="56"
            height="4"
            fill={props.isNight ? "#334d4a" : "#95ba74"}
          />

          {/* Winding dirt path */}
          <rect
            x="10"
            y="102"
            width="16"
            height="4"
            fill={props.isNight ? "#4b4557" : "#cbb38c"}
          />
          <rect
            x="24"
            y="98"
            width="18"
            height="4"
            fill={props.isNight ? "#4b4557" : "#cbb38c"}
          />
          <rect
            x="40"
            y="93"
            width="16"
            height="5"
            fill={props.isNight ? "#5a5266" : "#d8c29b"}
          />

          {/* Wooden fence posts */}
          <rect x="14" y="96" width="2" height="7" fill={railColor} />
          <rect x="26" y="92" width="2" height="7" fill={railColor} />
          <rect x="38" y="88" width="2" height="6" fill={railColor} />
          <rect x="14" y="97" width="12" height="1" fill={railColor} />
          <rect x="26" y="93" width="12" height="1" fill={railColor} />

          {/* Cottage beside the lighthouse */}
          <rect x="66" y="69" width="26" height="18" fill={wallLight} />
          <rect x="84" y="69" width="8" height="18" fill={wallShade} />
          {/* Cottage roof */}
          <rect x="64" y="65" width="30" height="4" fill={roofMain} />
          <rect x="66" y="62" width="26" height="3" fill={roofMain} />
          <rect x="68" y="59" width="22" height="3" fill={roofShade} />
          {/* Chimney */}
          <rect x="83" y="53" width="4" height="7" fill={wallShade} />
          <rect x="82" y="52" width="6" height="2" fill={railColor} />
          {/* Cottage windows & door */}
          <rect x="70" y="75" width="5" height="6" fill={windowFill} />
          <rect x="78" y="75" width="4" height="5" fill={windowFill} />
          <rect x="86" y="76" width="4" height="11" fill={roofShade} />
          {props.isNight && (
            <>
              <rect
                x="69"
                y="74"
                width="7"
                height="8"
                fill="#ffd56b"
                fill-opacity="0.28"
              />
              <rect
                x="77"
                y="74"
                width="6"
                height="7"
                fill="#ffd56b"
                fill-opacity="0.28"
              />
            </>
          )}

          {/* Lighthouse Tower */}
          <rect x="46" y="34" width="18" height="54" fill={wallLight} />
          <rect x="44" y="64" width="22" height="24" fill={wallLight} />
          <rect x="58" y="34" width="6" height="30" fill={wallShade} />
          <rect x="59" y="64" width="7" height="24" fill={wallShade} />

          {/* Red stripe accent band */}
          <rect x="46" y="48" width="18" height="5" fill={roofMain} />
          <rect x="58" y="48" width="6" height="5" fill={roofShade} />

          {/* Tower door & small slit windows */}
          <rect x="52" y="78" width="6" height="10" fill={roofShade} />
          <rect x="53" y="41" width="4" height="5" fill={windowFill} />
          <rect x="53" y="60" width="4" height="5" fill={windowFill} />
          {props.isNight && (
            <>
              <rect
                x="52"
                y="40"
                width="6"
                height="7"
                fill="#ffd56b"
                fill-opacity="0.3"
              />
              <rect
                x="52"
                y="59"
                width="6"
                height="7"
                fill="#ffd56b"
                fill-opacity="0.3"
              />
            </>
          )}

          {/* Gallery Deck & Railing */}
          <rect x="42" y="31" width="26" height="3" fill={railColor} />
          <rect x="43" y="27" width="2" height="4" fill={railColor} />
          <rect x="48" y="27" width="2" height="4" fill={railColor} />
          <rect x="54" y="27" width="2" height="4" fill={railColor} />
          <rect x="60" y="27" width="2" height="4" fill={railColor} />
          <rect x="65" y="27" width="2" height="4" fill={railColor} />
          <rect x="43" y="27" width="24" height="1" fill={railColor} />

          {/* Lantern Room Glass */}
          <rect x="48" y="18" width="14" height="9" fill={lanternFill} />
          <rect x="47" y="18" width="2" height="9" fill={railColor} />
          <rect x="61" y="18" width="2" height="9" fill={railColor} />
          <rect
            x="54"
            y="18"
            width="2"
            height="9"
            fill={railColor}
            fill-opacity="0.4"
          />

          {/* Pixel starburst flare when beam points forward toward viewer */}
          {showFlare && (
            <>
              <rect
                x="49"
                y="19"
                width="12"
                height="7"
                fill="#fff9d6"
                fill-opacity={Math.min(0.95, props.flareIntensity)}
              />
              <rect
                x="54"
                y="12"
                width="2"
                height="21"
                fill="#fff6b8"
                fill-opacity={Math.min(0.85, props.flareIntensity * 0.85)}
              />
              <rect
                x="43"
                y="22"
                width="24"
                height="2"
                fill="#fff6b8"
                fill-opacity={Math.min(0.85, props.flareIntensity * 0.85)}
              />
            </>
          )}

          {/* Lantern Dome & Spire + Fluttering Pixel Flag */}
          <rect x="46" y="15" width="18" height="3" fill={roofMain} />
          <rect x="48" y="12" width="14" height="3" fill={roofMain} />
          <rect x="51" y="9" width="8" height="3" fill={roofShade} />
          <rect x="54" y="3" width="2" height="6" fill={railColor} />
          <rect
            x="56"
            y={props.flagFrame % 2 === 0 ? 3 : 4}
            width="5"
            height="2"
            fill={roofMain}
          />
          <rect
            x="61"
            y={props.flagFrame % 2 === 0 ? 4 : 3}
            width="2"
            height="2"
            fill="#ffd56b"
          />

          {/* Day-mode warm sunlight sparkles near tower windows on hover */}
          {!props.isNight && props.isHovered && (
            <>
              <rect
                x={props.flagFrame % 2 === 0 ? 49 : 50}
                y="38"
                width="2"
                height="2"
                fill="#fff9d6"
              />
              <rect
                x={props.flagFrame % 2 === 0 ? 59 : 58}
                y="57"
                width="2"
                height="2"
                fill="#ffe79e"
              />
              <rect
                x="67"
                y={props.flagFrame % 2 === 0 ? 72 : 71}
                width="2"
                height="2"
                fill="#fff9d6"
              />
            </>
          )}
        </svg>
      );
    };
  },
});

export const PixelCloudSprite = defineComponent({
  name: "PixelCloudSprite",
  props: {
    variant: { type: Number, default: 0 },
    isNight: { type: Boolean, required: true },
  },
  setup(props) {
    return () => {
      const main = props.isNight ? "#48446c" : "#fffbf0";
      const shade = props.isNight ? "#373457" : "#e3e8e6";

      if (props.variant % 3 === 1) {
        return (
          <svg
            viewBox="0 0 36 16"
            class="pixel-art h-full w-full"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <rect x="8" y="2" width="14" height="3" fill={main} />
            <rect x="4" y="5" width="24" height="4" fill={main} />
            <rect x="1" y="9" width="34" height="4" fill={main} />
            <rect x="3" y="12" width="30" height="3" fill={shade} />
          </svg>
        );
      }

      if (props.variant % 3 === 2) {
        return (
          <svg
            viewBox="0 0 28 14"
            class="pixel-art h-full w-full"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <rect x="9" y="2" width="10" height="3" fill={main} />
            <rect x="4" y="5" width="20" height="4" fill={main} />
            <rect x="1" y="8" width="26" height="3" fill={main} />
            <rect x="3" y="11" width="22" height="2" fill={shade} />
          </svg>
        );
      }

      return (
        <svg
          viewBox="0 0 44 18"
          class="pixel-art h-full w-full"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="14" y="2" width="14" height="3" fill={main} />
          <rect x="8" y="5" width="26" height="4" fill={main} />
          <rect x="3" y="8" width="38" height="5" fill={main} />
          <rect x="1" y="11" width="42" height="3" fill={main} />
          <rect x="4" y="14" width="36" height="3" fill={shade} />
        </svg>
      );
    };
  },
});

export const PixelCelestialSprite = defineComponent({
  name: "PixelCelestialSprite",
  props: {
    isNight: { type: Boolean, required: true },
  },
  setup(props) {
    return () => {
      if (props.isNight) {
        return (
          <svg
            viewBox="0 0 24 24"
            class="pixel-art h-full w-full"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <rect x="8" y="3" width="7" height="2" fill="#fff0b8" />
            <rect x="6" y="5" width="5" height="2" fill="#fff0b8" />
            <rect x="5" y="7" width="4" height="10" fill="#fff0b8" />
            <rect x="6" y="17" width="6" height="2" fill="#fff0b8" />
            <rect x="8" y="19" width="8" height="2" fill="#f5d57a" />
            <rect x="14" y="17" width="3" height="2" fill="#f5d57a" />
            <rect x="12" y="5" width="3" height="2" fill="#fff8dc" />
          </svg>
        );
      }

      return (
        <svg
          viewBox="0 0 24 24"
          class="pixel-art h-full w-full"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          {/* Crisp stepped sun halo */}
          <rect x="8" y="2" width="8" height="20" fill="#ffe79e" fill-opacity="0.45" />
          <rect x="2" y="8" width="20" height="8" fill="#ffe79e" fill-opacity="0.45" />
          <rect x="6" y="4" width="12" height="16" fill="#ffd97d" />
          <rect x="4" y="6" width="16" height="12" fill="#ffd97d" />
          <rect x="8" y="8" width="8" height="8" fill="#fff4c7" />
        </svg>
      );
    };
  },
});

export const PixelGrassStrip = defineComponent({
  name: "PixelGrassStrip",
  props: {
    isNight: { type: Boolean, required: true },
    swayFrame: { type: Number, default: 0 },
    pointerGrassX: { type: Number, default: -1 },
  },
  setup(props) {
    return () => {
      const tip = props.isNight ? "#334f49" : "#9cc179";
      const mid = props.isNight ? "#223736" : "#7ba35e";
      const shift = props.swayFrame === 1 ? 1 : props.swayFrame === 2 ? -1 : 0;
      const blades = [14, 34, 58, 86, 114, 146, 178, 212, 244, 276, 304];

      return (
        <svg
          viewBox="0 0 320 40"
          preserveAspectRatio="none"
          class="pixel-art h-full w-full"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <path
            d="M0 14 H52 V10 H108 V16 H172 V12 H224 V18 H280 V12 H320 V40 H0 Z"
            fill="var(--hill-mid)"
          />
          <path
            d="M0 24 H36 V20 H88 V26 H144 V22 H212 V26 H268 V21 H320 V40 H0 Z"
            fill="var(--hill-near)"
          />
          {/* Animated integer-snapped grass tufts + cursor bend */}
          {blades.map((bx, i) => {
            const by = i % 2 === 0 ? 18 : 20;
            let cursorBend = 0;
            if (props.pointerGrassX >= 0) {
              const dist = bx - props.pointerGrassX;
              if (Math.abs(dist) < 28) {
                cursorBend = dist >= 0 ? 2 : -2;
              }
            }
            return (
              <g key={bx}>
                <rect x={bx} y={by} width="2" height="4" fill={mid} />
                <rect
                  x={bx + shift + cursorBend}
                  y={by - 3 + (cursorBend !== 0 ? 1 : 0)}
                  width="2"
                  height="3"
                  fill={tip}
                />
              </g>
            );
          })}
          {/* Tiny cozy pixel wildflowers */}
          <rect x={28 + shift} y="18" width="2" height="2" fill="#fce38a" />
          <rect x="64" y="23" width="2" height="2" fill="#f6a89e" />
          <rect x={132 + shift} y="21" width="2" height="2" fill="#fce38a" />
          <rect x="196" y="23" width="2" height="2" fill="#fff3cc" />
          <rect x={254 + shift} y="19" width="2" height="2" fill="#f6a89e" />
        </svg>
      );
    };
  },
});

export const PixelSkyIcon = defineComponent({
  name: "PixelSkyIcon",
  props: {
    isNight: { type: Boolean, required: true },
  },
  setup(props) {
    return () =>
      props.isNight ? (
        <svg
          viewBox="0 0 16 16"
          class="pixel-art h-4 w-4 shrink-0"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="6" y="1" width="4" height="2" fill="currentColor" />
          <rect x="6" y="13" width="4" height="2" fill="currentColor" />
          <rect x="1" y="6" width="2" height="4" fill="currentColor" />
          <rect x="13" y="6" width="2" height="4" fill="currentColor" />
          <rect x="5" y="5" width="6" height="6" fill="currentColor" />
          <rect x="3" y="3" width="2" height="2" fill="currentColor" />
          <rect x="11" y="3" width="2" height="2" fill="currentColor" />
          <rect x="3" y="11" width="2" height="2" fill="currentColor" />
          <rect x="11" y="11" width="2" height="2" fill="currentColor" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 16 16"
          class="pixel-art h-4 w-4 shrink-0"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="5" y="2" width="5" height="2" fill="currentColor" />
          <rect x="3" y="4" width="3" height="8" fill="currentColor" />
          <rect x="5" y="12" width="6" height="2" fill="currentColor" />
          <rect x="10" y="10" width="3" height="2" fill="currentColor" />
          <rect x="12" y="4" width="2" height="2" fill="currentColor" />
        </svg>
      );
  },
});

export const PixelAudioIcon = defineComponent({
  name: "PixelAudioIcon",
  props: {
    enabled: { type: Boolean, required: true },
  },
  setup(props) {
    return () => (
      <svg
        viewBox="0 0 16 16"
        class="pixel-art h-4 w-4 shrink-0"
        shape-rendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="2" y="6" width="3" height="4" fill="currentColor" />
        <rect x="5" y="4" width="2" height="8" fill="currentColor" />
        <rect x="7" y="2" width="2" height="12" fill="currentColor" />
        {props.enabled ? (
          <>
            <rect x="11" y="5" width="2" height="6" fill="currentColor" />
            <rect x="13" y="3" width="2" height="10" fill="currentColor" />
          </>
        ) : (
          <>
            <rect x="11" y="5" width="2" height="2" fill="currentColor" />
            <rect x="13" y="7" width="2" height="2" fill="currentColor" />
            <rect x="11" y="9" width="2" height="2" fill="currentColor" />
            <rect x="13" y="5" width="2" height="2" fill="currentColor" />
            <rect x="13" y="9" width="2" height="2" fill="currentColor" />
          </>
        )}
      </svg>
    );
  },
});
