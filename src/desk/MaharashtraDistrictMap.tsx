import { useMemo, useState, type MouseEvent } from "react";
import { TypewriterText } from "./DeskAnimate";
import {
  colorForPopulationLakh,
  districtSelectedColors,
  extrudeFillDeepForPopulation,
  extrudeFillForPopulation,
  maharashtraMapData as mapData,
  maharashtraPopulationLakhForDistrict as populationLakhForDistrict,
} from "./data/demographics";

type District = (typeof mapData.districts)[number];

type Props = {
  caption: string;
  lakhSuffix: string;
  croreSuffix: string;
  hoverLabel: string;
  districtHint: string;
  districtSelectedLabel: string;
  onDistrictChange: (districtName: string | null) => void;
};

export function MaharashtraDistrictMap({
  caption,
  lakhSuffix,
  croreSuffix,
  hoverLabel,
  districtHint,
  districtSelectedLabel,
  onDistrictChange,
}: Props) {
  const districts = mapData.districts as District[];
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const { minLakh, maxLakh, painted } = useMemo(() => {
    const rows = districts.map((d) => {
      const lakh = populationLakhForDistrict(d.name);
      return { ...d, lakh };
    });
    const lakhs = rows.map((r) => r.lakh);
    const minLakh = Math.min(...lakhs);
    const maxLakh = Math.max(...lakhs, 1);
    const painted = rows.map((r) => ({
      ...r,
      fill: colorForPopulationLakh(r.lakh, maxLakh),
      depthFill: extrudeFillForPopulation(r.lakh, maxLakh),
      depthFillDeep: extrudeFillDeepForPopulation(r.lakh, maxLakh),
    }));
    return { minLakh, maxLakh, painted };
  }, [districts]);

  const focusId = pinnedId ?? hoverId;
  const display = painted.find((d) => d.id === focusId) ?? null;

  const formatPop = (lakh: number) => {
    if (lakh >= 100) return `${(lakh / 100).toFixed(2)} ${croreSuffix}`;
    return `${lakh} ${lakhSuffix}`;
  };

  const [, , vbW, vbH] = mapData.viewBox.split(/\s+/).map(Number);

  const setScopeFromHover = (id: string | null, name: string | null) => {
    setHoverId(id);
    if (!pinnedId) onDistrictChange(name);
  };

  const togglePin = (id: string, name: string) => {
    if (pinnedId === id) {
      setPinnedId(null);
      setHoverId(null);
      onDistrictChange(null);
      return;
    }
    setPinnedId(id);
    setHoverId(id);
    onDistrictChange(name);
  };

  const clearIfLeavingMap = (e: MouseEvent<HTMLElement>) => {
    if (pinnedId) return;
    const next = e.relatedTarget;
    if (next instanceof Node && e.currentTarget.contains(next)) return;
    setHoverId(null);
    onDistrictChange(null);
  };

  return (
    <figure
      className="desk-mh-district-map"
      aria-label={caption}
      onMouseLeave={clearIfLeavingMap}
    >
      <figcaption className="desk-mh-district-map-caption">{caption}</figcaption>
      <div className="desk-mh-district-map-frame desk-mh-district-map-frame--solo">
        <div className="desk-mh-district-map-stage">
          <svg
            className="desk-mh-district-map-svg"
            viewBox={mapData.viewBox}
            preserveAspectRatio="xMidYMid meet"
            role="img"
          >
            <ellipse
              className="desk-mh-district-map-ground"
              cx={vbW * 0.5}
              cy={vbH * 0.92}
              rx={vbW * 0.38}
              ry={vbH * 0.065}
            />
            <g className="desk-mh-district-extrude-layer" aria-hidden>
              {painted.map((d) => {
                if (d.id === pinnedId) return null;
                return (
                <g key={`${d.id}-depth`}>
                  <path
                    className="desk-mh-district-depth desk-mh-district-depth--2"
                    d={d.d}
                    fill={d.depthFillDeep}
                    transform="translate(2.4 3.2)"
                  />
                  <path
                    className="desk-mh-district-depth desk-mh-district-depth--1"
                    d={d.d}
                    fill={d.depthFill}
                    transform="translate(6.2 8.4)"
                  />
                </g>
                );
              })}
            </g>
            {painted.map((d) => {
              const isPinned = d.id === pinnedId;
              const isHover = d.id === hoverId;
              const isPrimary = pinnedId ? isPinned : isHover;
              const isHoverPreview = Boolean(pinnedId && isHover && !isPinned);
              const liftY = isPinned ? -10.5 : isPrimary ? -5.5 : 0;
              const stackClass = [
                "desk-mh-district-stack",
                isPrimary ? "is-lifted" : "",
                isPinned ? "is-pinned-stack" : "",
              ]
                .filter(Boolean)
                .join(" ");
              const className = [
                "desk-mh-district-path",
                isPrimary ? "is-active" : "",
                isPinned ? "is-pinned" : "",
                isHoverPreview ? "is-hover-preview" : "",
              ]
                .filter(Boolean)
                .join(" ");
              const surfaceFill = isPinned ? districtSelectedColors.surface : d.fill;
              const strokeColor = isPinned
                ? districtSelectedColors.stroke
                : "#fff";
              return (
                <g
                  key={d.id}
                  className={stackClass}
                  transform={isPrimary ? `translate(0 ${liftY})` : undefined}
                >
                  {isPinned ? (
                    <>
                      <path
                        className="desk-mh-district-depth desk-mh-district-depth--lift-deep"
                        d={d.d}
                        fill={districtSelectedColors.extrudeDeep}
                        transform="translate(7.2 9.6)"
                        aria-hidden
                      />
                      <path
                        className="desk-mh-district-depth desk-mh-district-depth--lift"
                        d={d.d}
                        fill={districtSelectedColors.extrude}
                        transform="translate(5.4 7.2)"
                        aria-hidden
                      />
                    </>
                  ) : isPrimary ? (
                    <path
                      className="desk-mh-district-depth desk-mh-district-depth--lift"
                      d={d.d}
                      fill={d.depthFill}
                      transform="translate(4.8 6.2)"
                      aria-hidden
                    />
                  ) : null}
                  <path
                    className={className}
                    d={d.d}
                    fill={surfaceFill}
                    stroke={strokeColor}
                    strokeWidth={isPinned ? 2.5 : isPrimary ? 2 : isHoverPreview ? 1.5 : 1}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isPinned}
                    aria-label={`${d.name}, ${formatPop(d.lakh)}`}
                    onMouseEnter={() => setScopeFromHover(d.id, d.name)}
                    onFocus={() => setScopeFromHover(d.id, d.name)}
                    onClick={() => togglePin(d.id, d.name)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        togglePin(d.id, d.name);
                      }
                    }}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <div className="desk-mh-district-map-scale" aria-hidden>
        <span>{hoverLabel}</span>
        <div className="desk-mh-district-map-gradient" />
        <span>
          {formatPop(minLakh)} – {formatPop(maxLakh)}
        </span>
      </div>
      <p className="desk-mh-district-callout" aria-live="polite">
        {display ? (
          <>
            <span className="desk-mh-district-callout-name">{display.name}</span>
            {pinnedId === display.id ? (
              <span className="desk-mh-district-callout-pin">{districtSelectedLabel}</span>
            ) : null}
            <span className="desk-mh-district-callout-val">
              <TypewriterText
                key={`${display.id}-${pinnedId ?? "hover"}`}
                text={formatPop(display.lakh)}
                delayMs={80}
                charMs={24}
              />
            </span>
          </>
        ) : (
          <span className="desk-mh-district-callout-hint">{districtHint}</span>
        )}
      </p>
    </figure>
  );
}