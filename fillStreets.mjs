import { INITIAL_CENTER, INITIAL_ZOOM, INITIAL_TERRITORIES } from './src/territoriesData.js';
import fs from 'fs';

function isPointInPolygon(point, vs) {
    let x = point[0], y = point[1];
    let inside = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
        let xi = vs[i][0], yi = vs[i][1];
        let xj = vs[j][0], yj = vs[j][1];
        let intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

async function run() {
    let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    INITIAL_TERRITORIES.forEach(t => {
        t.polygon.forEach(p => {
            if (p[0] < minLat) minLat = p[0];
            if (p[0] > maxLat) maxLat = p[0];
            if (p[1] < minLng) minLng = p[1];
            if (p[1] > maxLng) maxLng = p[1];
        });
    });

    const pad = 0.003;
    const query = '[out:json][timeout:60];way["highway"]["name"](' + (minLat - pad) + ',' + (minLng - pad) + ',' + (maxLat + pad) + ',' + (maxLng + pad) + ');out geom;';

    const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json', 'User-Agent': 'TerritoryMapKropyvnytskyi/1.0' },
        body: JSON.stringify({ data: encodeURIComponent(query) })
    });

    const text = await response.text();
    console.log('Overpass response status:', response.status, 'length:', text.length);

    if (!response.ok) {
        console.error('Overpass API error. First 300 chars:', text.substring(0, 300));
        return;
    }

    let data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        console.error('Failed to parse JSON from Overpass response. First 300 chars:', text.substring(0, 300));
        return;
    }

    const ways = data.elements;
    console.log('Total ways received:', ways.length);

    let foundCount = 0;
    const updatedTerritories = INITIAL_TERRITORIES.map(t => {
        const streets = new Set();
        ways.forEach(way => {
            if (!way.geometry) return;
            const hasPointInside = way.geometry.some(pt => isPointInPolygon([pt.lat, pt.lon], t.polygon));
            if (hasPointInside) {
                streets.add(way.tags['name:uk'] || way.tags.name);
            }
        });

        const sortedStreets = Array.from(streets).sort().join(', ');
        if (sortedStreets) foundCount++;
        return { ...t, district: sortedStreets };
    });

    const fileContent = 'export const INITIAL_CENTER = ' + JSON.stringify(INITIAL_CENTER) + ';\nexport const INITIAL_ZOOM = ' + JSON.stringify(INITIAL_ZOOM) + ';\n\nexport const INITIAL_TERRITORIES = ' + JSON.stringify(updatedTerritories, null, 2) + ';\n';

    fs.writeFileSync('./src/territoriesData.js', fileContent);
    console.log('Updated ' + foundCount + ' territories.');
    console.log('Sample:', updatedTerritories.slice(0, 3).map(t => ({ id: t.id, district: t.district })));
}

run().catch(console.error);