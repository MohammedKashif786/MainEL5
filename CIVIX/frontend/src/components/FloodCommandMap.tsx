import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { Marker } from 'maplibre-gl';
import { LoginCityScene } from './LoginCityScene';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl(mapWorkerUrl);

const hazards = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[77.6184,12.9342],[77.6201,12.9344],[77.6203,12.9358],[77.6188,12.9362],[77.6184,12.9342]]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[77.6281,12.9373],[77.6297,12.9372],[77.6302,12.9385],[77.6286,12.939],[77.6281,12.9373]]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[77.6227,12.9291],[77.6244,12.9288],[77.6251,12.9301],[77.6236,12.9306],[77.6227,12.9291]]] } },
  ],
} as GeoJSON.FeatureCollection;

const routes = [
  [[77.6132,12.9351],[77.6162,12.9348],[77.6181,12.9362],[77.6212,12.9361],[77.6234,12.9375],[77.6275,12.9371],[77.6314,12.9388]],
  [[77.6150,12.9289],[77.6181,12.9298],[77.6207,12.9284],[77.6237,12.9302],[77.6268,12.9314],[77.6305,12.9308]],
] as [number, number][][];

function markerElement(className: string, content: string) {
  const element = document.createElement('div');
  element.className = className;
  element.innerHTML = content;
  return element;
}

export function FloodCommandMap() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = React.useState(false);
  useEffect(() => {
    if (!hostRef.current) return;
    try {
      const probe = document.createElement('canvas');
      const context = probe.getContext('webgl2');
      if (!context) {
        setWebglUnavailable(true);
        return;
      }
      context.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setWebglUnavailable(true);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
      container: hostRef.current,
      style: 'https://tiles.openfreemap.org/styles/dark',
      center: [77.6245, 12.9352], zoom: 15.6, pitch: 60, bearing: -20,
      interactive: false, attributionControl: false,
      fadeDuration: reduced ? 0 : 300,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
    const markers: Marker[] = [];
    let frame = 0;
    let start = 0;
    const routeFeatures: GeoJSON.Feature<GeoJSON.LineString>[] = routes.map((coordinates) => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'LineString' as const, coordinates } }));
    map.once('load', () => {
      try {
        map.setSky({ 'fog-color': '#0b1120', 'fog-ground-blend': 0.45, 'horizon-fog-blend': 0.8 });
      } catch {
        // OpenFreeMap style rendering remains usable if atmosphere settings are unavailable.
      }
      map.addSource('city-buildings', { type: 'vector', url: 'https://tiles.openfreemap.org/planet' });
      map.addLayer({ id: 'city-buildings-3d', type: 'fill-extrusion', source: 'city-buildings', 'source-layer': 'building', minzoom: 13, paint: { 'fill-extrusion-color': '#1a2233', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 8], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.86 } });
      map.addLayer({ id: 'city-buildings-edge', type: 'line', source: 'city-buildings', 'source-layer': 'building', minzoom: 15, paint: { 'line-color': '#38bdf8', 'line-width': 0.55, 'line-opacity': 0.28 } });
      map.addSource('bengaluru-terrain', { type: 'raster-dem', url: 'https://demotiles.maplibre.org/terrain-tiles/tiles.json', tileSize: 256, encoding: 'mapbox' });
      map.setTerrain({ source: 'bengaluru-terrain', exaggeration: 1.1 });
      map.addSource('flood-hazards', { type: 'geojson', data: hazards });
      map.addLayer({ id: 'hazard-fill', type: 'fill', source: 'flood-hazards', paint: { 'fill-color': '#ef4444', 'fill-opacity': 0.5 } });
      map.addLayer({ id: 'hazard-outline', type: 'line', source: 'flood-hazards', paint: { 'line-color': '#fb334f', 'line-width': 2.5, 'line-blur': 5, 'line-opacity': 0.85 } });
      map.addSource('response-routes', { type: 'geojson', data: { type: 'FeatureCollection', features: routeFeatures }, lineMetrics: true });
      map.addLayer({ id: 'route-glow', type: 'line', source: 'response-routes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#10b981', 'line-width': 11, 'line-opacity': 0.3, 'line-blur': 5 } });
      map.addLayer({ id: 'route-core', type: 'line', source: 'response-routes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#10b981', 'line-width': 5, 'line-opacity': 0.95 } });
      map.addLayer({ id: 'route-flow', type: 'line', source: 'response-routes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, '#0b6649', 0.25, '#10b981', 0.34, '#d1fae5', 0.43, '#10b981', 1, '#0b6649'], 'line-width': 2, 'line-opacity': 0.95 } });
      map.addSource('response-vehicles', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'vehicle-halo', type: 'circle', source: 'response-vehicles', paint: { 'circle-radius': 10, 'circle-color': '#fb334f', 'circle-opacity': 0.28, 'circle-blur': 0.8 } });
      map.addLayer({ id: 'vehicle-beacon', type: 'circle', source: 'response-vehicles', paint: { 'circle-radius': 4.2, 'circle-color': '#ffffff', 'circle-stroke-width': 2, 'circle-stroke-color': '#fb334f' } });

      const zones = [
        { position: [77.6193,12.9355] as [number,number], text: 'RISK ZONE: 0.85m' },
        { position: [77.6291,12.938] as [number,number], text: 'DRAINAGE CONGESTION' },
      ];
      zones.forEach(({ position, text }) => markers.push(new maplibregl.Marker({ element: markerElement('hazard-marker', `<span class="hazard-ping"></span>${text}`), anchor: 'bottom' }).setLngLat(position).addTo(map)));

      const routeLengths = routes.map((line) => {
        const lengths = [0];
        for (let i = 1; i < line.length; i++) {
          const [x1,y1] = line[i-1]; const [x2,y2] = line[i];
          lengths.push(lengths[i-1] + Math.hypot((x2-x1)*Math.cos(13*Math.PI/180), y2-y1));
        }
        return lengths;
      });
      const pointAt = (line: [number,number][], lengths: number[], t: number) => {
        const distance = ((t % 1) + 1) % 1 * lengths[lengths.length-1];
        const i = Math.max(1, lengths.findIndex((length) => length >= distance));
        const ratio = (distance - lengths[i-1]) / (lengths[i] - lengths[i-1] || 1);
        return [line[i-1][0] + (line[i][0]-line[i-1][0])*ratio, line[i-1][1] + (line[i][1]-line[i-1][1])*ratio];
      };
      let lastFrame = 0;
      const animate = (now: number) => {
        frame = requestAnimationFrame(animate);
        if (now - lastFrame < 33) return;
        lastFrame = now;
        if (!start) start = now;
        const elapsed = (now - start) / 1000;
        map.setBearing(-20 + elapsed * 1.2);
        const pulse = Math.sin(elapsed * 2.1);
        map.setPaintProperty('hazard-fill', 'fill-opacity', 0.5 + pulse * 0.15);
        map.setPaintProperty('hazard-outline', 'line-opacity', 0.7 + pulse * 0.2);
        map.setPaintProperty('route-core', 'line-opacity', 0.86 + Math.sin(elapsed * 2.8) * 0.1);
        map.setPaintProperty('route-glow', 'line-opacity', 0.25 + Math.sin(elapsed * 2.8) * 0.1);
        const phase = 0.05 + ((elapsed * 0.08) % 0.7);
        map.setPaintProperty('route-flow', 'line-gradient', ['interpolate', ['linear'], ['line-progress'], 0, '#0b6649', phase, '#10b981', phase + 0.08, '#d1fae5', phase + 0.16, '#10b981', 1, '#0b6649']);
        const points = routes.map((line, i) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: pointAt(line, routeLengths[i], elapsed * (i ? 0.045 : 0.055) + i * 0.48) } }));
        (map.getSource('response-vehicles') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: points } as GeoJSON.FeatureCollection);
      };
      if (!reduced) frame = requestAnimationFrame(animate);
      else {
        (map.getSource('response-vehicles') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: routes.map((line) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: line[0] } })) } as GeoJSON.FeatureCollection);
      }
    });
    return () => { cancelAnimationFrame(frame); markers.forEach((marker) => marker.remove()); map.remove(); };
  }, []);
  if (webglUnavailable) {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#07111f]" aria-hidden="true">
        <div className="h-full w-full opacity-40 [filter:brightness(.58)_saturate(.7)]"><LoginCityScene /></div>
        <div className="absolute inset-0 bg-[#07111f]/55" />
      </div>
    );
  }
  return <div className="absolute inset-0" aria-hidden="true"><div ref={hostRef} className="h-full w-full" /></div>;
}

export function MonsoonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let drops: { x:number; y:number; length:number; speed:number }[] = [];
    let reflections: { x:number; y:number; width:number; phase:number }[] = [];
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio;
      canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
      context.setTransform(ratio,0,0,ratio,0,0);
      drops = Array.from({ length: Math.min(110, Math.floor(innerWidth / 11)) }, () => ({ x: Math.random()*innerWidth, y: Math.random()*innerHeight, length: 8+Math.random()*14, speed: 3+Math.random()*4 }));
      reflections = Array.from({ length: 18 }, () => ({ x: Math.random()*innerWidth, y: innerHeight*(0.58+Math.random()*0.38), width: 20+Math.random()*70, phase: Math.random()*Math.PI*2 }));
    };
    const draw = (now = 0) => {
      context.clearRect(0,0,innerWidth,innerHeight);
      context.lineWidth = 1;
      reflections.forEach((reflection) => {
        context.globalAlpha = 0.04 + (Math.sin(now / 950 + reflection.phase) + 1) * 0.025;
        context.strokeStyle = '#bae6fd';
        context.beginPath();
        context.moveTo(reflection.x, reflection.y);
        context.lineTo(reflection.x + reflection.width, reflection.y - 1);
        context.stroke();
      });
      context.globalAlpha = 1;
      context.strokeStyle = 'rgba(148, 204, 230, .18)'; context.lineWidth = 1;
      context.beginPath();
      drops.forEach((drop) => { context.moveTo(drop.x,drop.y); context.lineTo(drop.x-3,drop.y+drop.length); if (!reduced) { drop.x -= 0.8; drop.y += drop.speed; if (drop.y > innerHeight) { drop.y = -drop.length; drop.x = Math.random()*innerWidth; } } });
      context.stroke();
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    resize(); window.addEventListener('resize',resize); draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize',resize); };
  }, []);
  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />;
}
