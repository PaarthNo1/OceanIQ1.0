import React, { useEffect, useRef } from 'react';
import maplibregl, { LngLatBounds } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { ScatterplotLayer, PolygonLayer } from '@deck.gl/layers';

const INDIAN_OCEAN_CENTER = [75, 5];
const DEFAULT_ZOOM = 3;

export default function ComparisonMap({ datasets, activeParam }) {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const deckOverlay = useRef(null);

    useEffect(() => {
        if (map.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: 'https://demotiles.maplibre.org/style.json',
            center: INDIAN_OCEAN_CENTER,
            zoom: DEFAULT_ZOOM,
            minZoom: 2,
            attributionControl: false
        });

        map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

        const overlay = new MapboxOverlay({
            layers: [],
            glOptions: { antialias: true, preserveDrawingBuffer: true }
        });

        map.current.addControl(overlay);
        deckOverlay.current = overlay;

        const resizeObserver = new ResizeObserver(() => {
            if (map.current) {
                map.current.resize();
            }
        });
        if (mapContainer.current) {
            resizeObserver.observe(mapContainer.current);
        }

        return () => {
            resizeObserver.disconnect();
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!deckOverlay.current || !datasets || datasets.length === 0) return;

        const layers = [];
        const allCoords = [];

        const hexToRgb = (hex) => {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : [0, 0, 0];
        };

        datasets.forEach(ds => {
            if (!ds.rows || ds.rows.length === 0) return;
            const dataPoints = ds.rows.map(r => {
                const lat = Number(r.lat);
                const lon = Number(r.lon);
                if (isNaN(lat) || isNaN(lon)) return null;
                return { position: [lon, lat], ...r };
            }).filter(Boolean);

            if (dataPoints.length === 0) return;
            dataPoints.forEach(p => allCoords.push(p.position));

            const rgb = hexToRgb(ds.color || '#000000');

            const lats = dataPoints.map(p => p.position[1]);
            const lons = dataPoints.map(p => p.position[0]);
            let minLat = Math.min(...lats);
            let maxLat = Math.max(...lats);
            let minLon = Math.min(...lons);
            let maxLon = Math.max(...lons);

            if (maxLat - minLat < 0.01) { minLat -= 0.1; maxLat += 0.1; }
            if (maxLon - minLon < 0.01) { minLon -= 0.1; maxLon += 0.1; }

            const polygonData = [{
                contour: [
                    [minLon, minLat],
                    [maxLon, minLat],
                    [maxLon, maxLat],
                    [minLon, maxLat],
                    [minLon, minLat]
                ]
            }];

            console.log(`Debug Poly [${ds.name}]:`, polygonData[0].contour);

            layers.push(
                new PolygonLayer({
                    id: `poly-${ds.id}`,
                    data: polygonData,
                    pickable: false,
                    stroked: true,
                    filled: true,
                    wireframe: false, 
                    lineWidthMinPixels: 2,
                    getPolygon: d => d.contour,
                    getFillColor: [...rgb, 50], 
                    getLineColor: [...rgb, 255], 
                    getLineWidth: 2
                })
            );

            layers.push(
                new ScatterplotLayer({
                    id: `scatter-${ds.id}`,
                    data: dataPoints,
                    pickable: true,
                    opacity: 0.8,
                    stroked: false,
                    filled: true,
                    radiusScale: 1,
                    radiusMinPixels: 3,
                    radiusMaxPixels: 8,
                    getPosition: d => d.position,
                    getFillColor: [...rgb, 200],
                    getRadius: 5000
                })
            );
        });

        if (datasets.length === 2 && activeParam) {
            const ds1 = datasets[0];
            const ds2 = datasets[1];

            const getPoints = (ds) => ds.rows.map(r => ({
                lat: Number(r.lat),
                lon: Number(r.lon),
                val: Number(r[activeParam.key])
            })).filter(p => !isNaN(p.lat) && !isNaN(p.lon) && !isNaN(p.val));

            const points1 = getPoints(ds1);
            const points2 = getPoints(ds2);

            if (points1.length > 0 && points2.length > 0) {
                const gridSize = 1.0;
                const grid = {}; 
                const addToGrid = (points, isDs1) => {
                    points.forEach(p => {
                        const latIdx = Math.floor(p.lat / gridSize);
                        const lonIdx = Math.floor(p.lon / gridSize);
                        const key = `${latIdx}_${lonIdx}`;

                        if (!grid[key]) grid[key] = { s1: 0, c1: 0, s2: 0, c2: 0, lat: latIdx * gridSize, lon: lonIdx * gridSize };

                        if (isDs1) { grid[key].s1 += p.val; grid[key].c1++; }
                        else { grid[key].s2 += p.val; grid[key].c2++; }
                    });
                };

                addToGrid(points1, true);
                addToGrid(points2, false);

                const gridPolygons = [];

                Object.values(grid).forEach(cell => {
                    if (cell.c1 > 0 && cell.c2 > 0) {
                        const mean1 = cell.s1 / cell.c1;
                        const mean2 = cell.s2 / cell.c2;
                        const delta = mean1 - mean2;

                        const maxDelta = 2;
                        const t = Math.max(-1, Math.min(1, delta / maxDelta)); // -1 to 1

                        let color = [200, 200, 200];
                        if (t > 0) {
                            const intensity = Math.floor(255 * t);
                            color = [255, 255 - intensity, 255 - intensity];
                        } else {
                            const intensity = Math.floor(255 * Math.abs(t));
                            color = [255 - intensity, 255 - intensity, 255];
                        }

                        gridPolygons.push({
                            contour: [
                                [cell.lon, cell.lat],
                                [cell.lon + gridSize, cell.lat],
                                [cell.lon + gridSize, cell.lat + gridSize],
                                [cell.lon, cell.lat + gridSize],
                                [cell.lon, cell.lat]
                            ],
                            color: [...color, 150], 
                            delta
                        });
                    }
                });

                if (gridPolygons.length > 0) {
                    layers.unshift( 
                        new PolygonLayer({
                            id: 'diff-heatmap',
                            data: gridPolygons,
                            pickable: true,
                            stroked: true,
                            filled: true,
                            wireframe: false,
                            getPolygon: d => d.contour,
                            getFillColor: d => d.color,
                            getLineColor: [255, 255, 255, 50],
                            getLineWidth: 1
                        })
                    );
                }
            }
        }

        deckOverlay.current.setProps({ layers });

        if (map.current && allCoords.length > 0) {
            const bounds = allCoords.reduce((b, c) => b.extend(c), new LngLatBounds(allCoords[0], allCoords[0]));
            map.current.fitBounds(bounds, { padding: 50, maxZoom: 8 });
        }

    }, [datasets, activeParam]);

    return (
        <div className="w-full h-full relative">
            <div ref={mapContainer} className="w-full h-full" />

            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-2 rounded-lg border border-gray-200 shadow-sm text-xs">
                <div className="font-semibold text-gray-700 mb-1">Coverage Areas</div>
                {datasets.map(ds => (
                    <div key={ds.id} className="flex items-center gap-2 mb-1 last:mb-0">
                        <span className="w-3 h-3 rounded-sm opacity-50 border" style={{ backgroundColor: ds.color, borderColor: ds.color }}></span>
                        <span className="text-gray-600">{ds.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
