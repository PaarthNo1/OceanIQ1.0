
import React, { useState } from "react";
import {
  ArrowLeftRight,
  SlidersHorizontal,
  Filter,
  Calendar,
  Layers,
  X,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const INITIAL_DATASETS = [
  {
    id: "ds1",
    name: "Arabian Sea – Monsoon 2024",
    region: "Arabian Sea",
    lastUpdated: "2025-11-20",
    parameters: ["Temperature", "Salinity", "Chlorophyll"],
    depthRange: "0–2000 m",
    status: "In review",
    stations: 184,
    avgTempSurface: "27.4 °C",
    profiles: 820,
    suspiciousPoints: 42,
  },
  {
    id: "ds2",
    name: "Bay of Bengal – Argo Floats",
    region: "Bay of Bengal",
    lastUpdated: "2025-10-05",
    parameters: ["Temperature", "Salinity"],
    depthRange: "0–1000 m",
    status: "Published",
    stations: 96,
    avgTempSurface: "28.1 °C",
    profiles: 520,
    suspiciousPoints: 18,
  },
  {
    id: "ds3",
    name: "Indian Ocean – BGC Profiles",
    region: "Central Indian Ocean",
    lastUpdated: "2025-09-12",
    parameters: ["Chlorophyll", "Oxygen", "Nitrate"],
    depthRange: "0–600 m",
    status: "Draft",
    stations: 52,
    avgTempSurface: "26.3 °C",
    profiles: 260,
    suspiciousPoints: 8,
  },
  {
    id: "ds4",
    name: "Southern Ocean – Anomaly Watch",
    region: "Southern Ocean",
    lastUpdated: "2025-08-01",
    parameters: ["Temperature", "Salinity", "Oxygen"],
    depthRange: "0–4000 m",
    status: "In review",
    stations: 210,
    avgTempSurface: "4.8 °C",
    profiles: 640,
    suspiciousPoints: 55,
  },
];

const PARAMETER_OPTIONS = [
  "All parameters",
  "Temperature",
  "Salinity",
  "Chlorophyll",
  "Oxygen",
];
const DATE_OPTIONS = ["All time", "Last 7 days", "Last 30 days", "This year"];

function guessRegionFromCoords(lat, lon) {
  if (lat < -40) return "Southern Ocean";
  if (lat >= 0 && lat <= 30 && lon >= 40 && lon <= 80) return "Arabian Sea";
  if (lat >= 0 && lat <= 25 && lon >= 80 && lon <= 100) return "Bay of Bengal";
  if (lat >= -30 && lat <= 10 && lon >= 40 && lon <= 100)
    return "Central Indian Ocean";
  return "Open Ocean";
}

function generateMetricsFromCoords(lat, lon, region) {
  const base = Math.abs(Math.round(lat * lon)) || 1;
  const stations = 40 + (base % 200);
  const profiles = 150 + (base % 700);
  const suspiciousPoints = 5 + (base % 60);

  let avgTemp;
  if (region === "Southern Ocean") avgTemp = 2 + (base % 3);
  else if (region === "Open Ocean") avgTemp = 22 + (base % 5); 
  else avgTemp = 25 + (base % 4); 

  return {
    stations,
    profiles,
    suspiciousPoints,
    avgTempSurface: `${avgTemp.toFixed(1)} °C`,
  };
}

function buildTempProfile(avgTempSurfaceStr, region) {
  const surface = parseFloat(avgTempSurfaceStr) || 25;
  const maxDepth =
    region === "Southern Ocean" ? 4000 : region === "Arabian Sea" ? 2000 : 1000;

  const points = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const depth = (maxDepth / steps) * i;
    const temp = surface - (i * (region === "Southern Ocean" ? 0.7 : 0.5));
    points.push({
      depth,
      temperature: parseFloat(temp.toFixed(2)),
    });
  }
  return points;
}

export default function DatasetComparison() {
  const [datasets, setDatasets] = useState(INITIAL_DATASETS);

  const [selectedIds, setSelectedIds] = useState([
    INITIAL_DATASETS[0].id,
    INITIAL_DATASETS[1].id,
  ]);
  const [parameterFilter, setParameterFilter] = useState("All parameters");
  const [dateRangeFilter, setDateRangeFilter] = useState("Last 30 days");

  const [latInput, setLatInput] = useState("");
  const [lonInput, setLonInput] = useState("");
  const [coordError, setCoordError] = useState("");

  const canAddMore = selectedIds.length < 4;

  const handleChangeDataset = (index, newId) => {
    setSelectedIds((prev) => {
      const copy = [...prev];
      copy[index] = newId;
      return copy;
    });
  };

  const handleRemoveColumn = (index) => {
    setSelectedIds((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddColumn = () => {
    if (!canAddMore) return;
    const remaining = datasets.find((d) => !selectedIds.includes(d.id));
    setSelectedIds((prev) => [
      ...prev,
      (remaining && remaining.id) || datasets[0].id,
    ]);
  };

  const getDatasetById = (id) =>
    datasets.find((d) => d.id === id) || datasets[0];

  const handleAddFromCoordinates = () => {
    setCoordError("");

    if (!canAddMore) {
      setCoordError("You can compare up to four datasets at once.");
      return;
    }

    const lat = parseFloat(latInput);
    const lon = parseFloat(lonInput);

    if (
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      setCoordError("Please enter valid latitude (−90 to 90) and longitude (−180 to 180).");
      return;
    }

    const region = guessRegionFromCoords(lat, lon);
    const metrics = generateMetricsFromCoords(lat, lon, region);

    const id = `coord-${lat.toFixed(2)}-${lon.toFixed(2)}`;
    const name = `${region} – ${lat.toFixed(1)}°, ${lon.toFixed(1)}°`;

    const exists = datasets.some((ds) => ds.id === id);
    let newDatasetList = datasets;

    if (!exists) {
      const newDataset = {
        id,
        name,
        region,
        lastUpdated: "2025-11-25",
        parameters:
          region === "Southern Ocean"
            ? ["Temperature", "Salinity", "Oxygen"]
            : ["Temperature", "Salinity", "Chlorophyll"],
        depthRange:
          region === "Southern Ocean"
            ? "0–4000 m"
            : region === "Arabian Sea"
            ? "0–2000 m"
            : "0–1000 m",
        status: "Custom from coordinates",
        ...metrics,
      };

      newDatasetList = [...datasets, newDataset];
      setDatasets(newDatasetList);
    }

    setSelectedIds((prev) => [...prev, id]);

   
  };

  return (
    <div className="min-h-screen bg-[#F4FAFC] text-[#00324D] flex flex-col">
      <header className="border-b border-[#E2EEF2] bg-[#F4FAFC]/95 backdrop-blur px-4 md:px-8 py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-3 py-1 shadow-sm border border-[#E2EEF2] mb-2">
              <ArrowLeftRight className="h-4 w-4 text-[#0078A6]" />
              <span className="text-xs font-semibold tracking-tight">
                OceanIQ Dataset Comparison
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight">
              Compare ocean datasets side-by-side
            </h1>
            <p className="mt-1 text-xs md:text-sm text-[#6B7B88]">
              Quickly contrast regions, depth ranges, and key metrics across
              multiple OceanIQ datasets – including custom locations from
              latitude &amp; longitude.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px]">
            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-white border border-[#E2EEF2] text-[#00324D] shadow-sm">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0078A6]" />
              <span>Comparing</span>
              <span className="font-semibold">{selectedIds.length}</span>
              <span>datasets</span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-white border border-[#E2EEF2] text-[#00324D] shadow-sm">
              <Filter className="h-3.5 w-3.5 text-[#16A34A]" />
              <select
                value={parameterFilter}
                onChange={(e) => setParameterFilter(e.target.value)}
                className="bg-transparent text-[11px] focus:outline-none cursor-pointer"
              >
                {PARAMETER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-white border border-[#E2EEF2] text-[#00324D] shadow-sm">
              <Calendar className="h-3.5 w-3.5 text-[#D97706]" />
              <select
                value={dateRangeFilter}
                onChange={(e) => setDateRangeFilter(e.target.value)}
                className="bg-transparent text-[11px] focus:outline-none cursor-pointer"
              >
                {DATE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 md:px-8 py-4 md:py-6">
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white border border-[#E2EEF2] px-4 py-3 text-[11px] text-[#4A5B66] shadow-sm flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <span>
                Active parameter filter:{" "}
                <span className="font-semibold">{parameterFilter}</span> • Date
                range:{" "}
                <span className="font-semibold">{dateRangeFilter}</span>
              </span>
              <span className="ml-2 text-[#9BAABC] hidden md:inline">
                Tip: Add up to four datasets to this comparison.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 text-[11px]">
                <Layers className="h-3.5 w-3.5 text-[#0078A6]" />
                <span className="font-semibold">
                  Add dataset from coordinates
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[#9BAABC]">Lat</span>
                <input
                  type="number"
                  step="0.1"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  className="w-20 rounded-xl border border-[#E2EEF2] bg-[#F4FAFC] px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-[#0078A6]"
                  placeholder="e.g. 15.5"
                />
                <span className="text-[#9BAABC]">Lon</span>
                <input
                  type="number"
                  step="0.1"
                  value={lonInput}
                  onChange={(e) => setLonInput(e.target.value)}
                  className="w-20 rounded-xl border border-[#E2EEF2] bg-[#F4FAFC] px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-[#0078A6]"
                  placeholder="e.g. 72.3"
                />
                <button
                  type="button"
                  onClick={handleAddFromCoordinates}
                  className="ml-1 rounded-2xl bg-[#0078A6] text-white px-3 py-1.5 text-[11px] font-medium hover:bg-[#006085]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {coordError && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11px] text-[#B91C1C]">
              {coordError}
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {selectedIds.map((id, index) => {
              const ds = getDatasetById(id);
              const hasSelectedParameter =
                parameterFilter === "All parameters" ||
                ds.parameters.includes(parameterFilter);
              const tempProfile = buildTempProfile(
                ds.avgTempSurface,
                ds.region
              );

              return (
                <section
                  key={id + index}
                  className="rounded-3xl border border-[#E2EEF2] bg-white shadow-md flex flex-col"
                >
                  <div className="border-b border-[#E2EEF2] px-3 py-3 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <select
                        value={id}
                        onChange={(e) =>
                          handleChangeDataset(index, e.target.value)
                        }
                        className="w-full bg-transparent text-xs font-semibold text-[#00324D] truncate focus:outline-none cursor-pointer"
                      >
                        {datasets.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-[#6B7B88] truncate">
                        {ds.region} • {ds.depthRange}
                      </p>
                    </div>

                    {selectedIds.length > 1 && (
                      <button
                        onClick={() => handleRemoveColumn(index)}
                        className="shrink-0 h-7 w-7 inline-flex items-center justify-center rounded-full bg-[#F4FAFC] text-[#9BAABC] hover:text-[#00324D]"
                        title="Remove from comparison"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="px-3 pt-3">
                    <div className="inline-flex items-center gap-1 rounded-full bg-[#F4FAFC] border border-[#E2EEF2] px-2 py-1 text-[10px] text-[#4A5B66]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          ds.status === "Published"
                            ? "bg-[#16A34A]"
                            : ds.status === "In review"
                            ? "bg-[#D97706]"
                            : "bg-[#9BAABC]"
                        }`}
                      />
                      <span>{ds.status}</span>
                      <span className="text-[#9BAABC]">
                        • updated {ds.lastUpdated}
                      </span>
                    </div>
                  </div>

                  <div className="px-3 pt-3 pb-2 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-2xl bg-[#F4FAFC] border border-[#E2EEF2] p-2">
                      <div className="text-[#9BAABC]">Stations</div>
                      <div className="text-sm font-semibold">{ds.stations}</div>
                    </div>
                    <div className="rounded-2xl bg-[#F4FAFC] border border-[#E2EEF2] p-2">
                      <div className="text-[#9BAABC]">Profiles</div>
                      <div className="text-sm font-semibold">{ds.profiles}</div>
                    </div>
                    <div className="rounded-2xl bg-[#F4FAFC] border border-[#E2EEF2] p-2">
                      <div className="text-[#9BAABC]">Avg surface temp</div>
                      <div className="text-sm font-semibold">
                        {ds.avgTempSurface}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#FFF4E5] border border-[#FED7AA] p-2">
                      <div className="text-[#C05621] text-[10px]">
                        Suspicious points
                      </div>
                      <div className="text-sm font-semibold text-[#C05621]">
                        {ds.suspiciousPoints}
                      </div>
                    </div>
                  </div>

                  <div className="px-3 pb-3">
                    <div className="rounded-2xl bg-[#F4FAFC] border border-[#E2EEF2] p-2 text-[11px]">
                      <div className="text-[#9BAABC] mb-1">Parameters</div>
                      <div className="flex flex-wrap gap-1">
                        {ds.parameters.map((p) => (
                          <span
                            key={p}
                            className={`px-2 py-0.5 rounded-full border text-[10px] ${
                              parameterFilter !== "All parameters" &&
                              p === parameterFilter
                                ? "bg-[#0078A6] text-white border-[#0078A6]"
                                : "bg-white border-[#E2EEF2]"
                            }`}
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                      {!hasSelectedParameter &&
                        parameterFilter !== "All parameters" && (
                          <p className="mt-1 text-[10px] text-[#B91C1C]">
                            This dataset does not contain{" "}
                            <span className="font-semibold">
                              {parameterFilter}
                            </span>{" "}
                            measurements.
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="mt-auto px-3 pb-3">
                    <div className="rounded-2xl border border-[#E2EEF2] bg-[#F4FAFC] h-40 flex flex-col text-[11px]">
                      <div className="flex items-center justify-between px-3 pt-2 pb-1">
                        <div className="flex items-center gap-1">
                          <Layers className="h-4 w-4 text-[#0078A6]" />
                          <span className="font-medium text-[#4A5B66]">
                            Temperature–depth profile
                          </span>
                        </div>
                        <span className="text-[10px] text-[#9BAABC]">
                          Depth (m) vs °C
                        </span>
                      </div>
                      <div className="flex-1 px-2 pb-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={tempProfile}
                            margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="depth"
                              tick={{ fontSize: 9 }}
                              label={{
                                value: "Depth (m)",
                                position: "insideBottom",
                                offset: -2,
                                fontSize: 9,
                              }}
                            />
                            <YAxis
                              tick={{ fontSize: 9 }}
                              label={{
                                value: "Temperature (°C)",
                                angle: -90,
                                position: "insideLeft",
                                fontSize: 9,
                              }}
                            />
                            <Tooltip
                              formatter={(value, name) => [
                                `${value} °C`,
                                "Temperature",
                              ]}
                              labelFormatter={(label) => `Depth: ${label} m`}
                            />
                            <Line
                              type="monotone"
                              dataKey="temperature"
                              dot={false}
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}

            {canAddMore && (
              <button
                type="button"
                onClick={handleAddColumn}
                className="rounded-3xl border border-dashed border-[#C4E6F0] bg-[#F4FAFC] hover:bg-[#E6F3F7] text-[#0078A6] flex flex-col items-center justify-center text-sm font-medium min-h-[260px] shadow-sm"
              >
                <span className="h-9 w-9 rounded-full bg-white border border-[#C4E6F0] flex items-center justify-center mb-2">
                  <Layers className="h-4 w-4" />
                </span>
                Add dataset to comparison
                <span className="text-[11px] text-[#6B7B88] mt-1 px-4 text-center">
                  Pick from existing OceanIQ datasets. For custom locations, use
                  the latitude/longitude panel above.
                </span>
              </button>
            )}
          </div>

          <section className="mt-2 grid gap-3 md:grid-cols-3 text-[11px]">
            <div className="rounded-2xl bg-white border border-[#E2EEF2] p-3 shadow-sm">
              <h3 className="text-[12px] font-semibold text-[#00324D] mb-1">
                Data quality &amp; anomalies
              </h3>
              <ul className="list-disc list-inside text-[#4A5B66] space-y-0.5">
                <li>Suspicious points per 100 profiles</li>
                <li>QC-flag distribution by parameter</li>
                <li>Outlier density by depth band</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-white border border-[#E2EEF2] p-3 shadow-sm">
              <h3 className="text-[12px] font-semibold text-[#00324D] mb-1">
                Spatial &amp; temporal coverage
              </h3>
              <ul className="list-disc list-inside text-[#4A5B66] space-y-0.5">
                <li>Number of stations per 1° grid cell</li>
                <li>Time span covered vs selected date range</li>
                <li>Repeat visits to the same locations</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-white border border-[#E2EEF2] p-3 shadow-sm">
              <h3 className="text-[12px] font-semibold text-[#00324D] mb-1">
                Vertical structure &amp; extremes
              </h3>
              <ul className="list-disc list-inside text-[#4A5B66] space-y-0.5">
                <li>Mixed-layer depth comparison</li>
                <li>Minimum oxygen / maximum stratification</li>
                <li>Surface vs deep anomalies per region</li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
