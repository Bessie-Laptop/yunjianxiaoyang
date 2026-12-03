import { useTexture } from '@react-three/drei';
import { useMemo } from 'react';
import { CatmullRomCurve3, Color, Float32BufferAttribute, IcosahedronGeometry, MeshPhysicalMaterial, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';

type Point = [number, number, number];
type Kind = 'jade' | 'bronze' | 'celadon';

type Profile = {
  kind: Kind;
  color?: string;
  accent?: string;
  hooves?: string;
  length?: number;
  bulk?: number;
  lift?: number;
  horn?: number;
  reclined?: boolean;
  etched?: boolean;
  tail?: boolean;
};

export const sculptedSheepProfiles: Readonly<Partial<Record<string, Profile>>> = {
  r0: { kind: 'bronze', etched: true },
  r1: { kind: 'bronze', color: '#766b54', accent: '#a28d70', lift: .17, bulk: .87, horn: .82, etched: true, tail: true },
  r2: { kind: 'bronze', color: '#66847a', accent: '#9b7667', hooves: '#a99b79', bulk: .68, lift: .23, horn: .58, tail: true },
  r3: { kind: 'jade', color: '#e3c38e', reclined: true, horn: .66, etched: true },
  r4: { kind: 'jade', color: '#e9bb81', accent: '#67463e', reclined: true, horn: .49, tail: true },
  r5: { kind: 'jade', color: '#e1e2bf', lift: .10, bulk: .84, horn: .79, tail: true },
  r6: { kind: 'jade', color: '#f0d7c8', lift: .23, bulk: .67, horn: .82, tail: true, etched: true },
  r7: { kind: 'jade', color: '#e8dfce', bulk: .81, horn: .86, tail: true },
  r8: { kind: 'jade', reclined: true, etched: true },
  r9: { kind: 'jade', color: '#dcd7c7', bulk: .78, horn: .72, etched: true, tail: true },
  r10: { kind: 'jade', color: '#d3c69d', accent: '#bd9d67', reclined: true, horn: .77, length: 1.11, tail: true },
  r11: { kind: 'jade', color: '#b7bc96', accent: '#a48e62', hooves: '#a37b47', horn: .68, tail: true, etched: true },
  r12: { kind: 'jade', color: '#d6d9c6', reclined: true, horn: .87, tail: true },
  r13: { kind: 'jade', color: '#c1c6ad', accent: '#b9a074', reclined: true, horn: .94, length: 1.12, tail: true },
  r14: { kind: 'jade', color: '#c5b573', accent: '#b69450', hooves: '#a88747', bulk: .73, lift: .20, horn: .93, tail: true },
  r15: { kind: 'celadon', color: '#63433d', accent: '#89625a', hooves: '#53342d', bulk: .82, lift: .12, horn: .85, tail: true },
  r16: { kind: 'celadon', color: '#e1e7e9', accent: '#224984', hooves: '#25477e', bulk: .68, lift: .18, horn: .9, etched: true, tail: true },
  r17: { kind: 'celadon', color: '#9b986d', accent: '#8a845d', hooves: '#8b805d', bulk: 1.03, horn: .78, etched: true, tail: true },
  r18: { kind: 'celadon', tail: true },
};

const styles = {
  jade: { body: '#efe1c4', horn: '#f5e6d4', line: '#bd925b', hoof: '#e7cfaa', metal: 0, rough: .27 },
  bronze: { body: '#4d6152', horn: '#554e3d', line: '#ba9961', hoof: '#413b30', metal: .72, rough: .43 },
  celadon: { body: '#bcb27a', horn: '#b4a36d', line: '#887441', hoof: '#755231', metal: 0, rough: .26 },
};

function Line({ points, color, radius = .009 }: { points: Point[]; color: string; radius?: number }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map(p => new Vector3(...p))), [points]);
  return <mesh><tubeGeometry args={[curve, Math.max(16, points.length * 3), radius, 6, false]} />
    <meshStandardMaterial color={color} roughness={.45} /></mesh>;
}

function Horn({ points, base, material }: {
  points: Point[]; base: number; material: MeshPhysicalMaterial;
}) {
  const geometry = useMemo(() => {
    const curve = new CatmullRomCurve3(points.map(point => new Vector3(...point)));
    const lengthSteps = 56;
    const ringSteps = 12;
    const tube = new TubeGeometry(curve, lengthSteps, base, ringSteps, false);
    const position = tube.attributes.position;
    const vertex = new Vector3();
    for (let row = 0; row <= lengthSteps; row++) {
      const t = row / lengthSteps;
      const center = curve.getPointAt(t);
      const rib = 1 - .085 * (.5 + .5 * Math.cos(t * Math.PI * 28)) ** 4;
      const taper = (1 - .62 * t ** 1.6) * Math.sqrt(Math.min(1, (1 - t) * 20 + .012));
      for (let ring = 0; ring <= ringSteps; ring++) {
        const index = row * (ringSteps + 1) + ring;
        vertex.fromBufferAttribute(position, index).sub(center).multiplyScalar(rib * taper).add(center);
        position.setXYZ(index, vertex.x, vertex.y, vertex.z);
      }
    }
    tube.computeVertexNormals();
    return tube;
  }, [points, base]);
  return <mesh castShadow receiveShadow geometry={geometry} material={material} />;
}

function Oval({ at, size, material, tilt = 0 }: {
  at: Point; size: Point; material: MeshPhysicalMaterial; tilt?: number;
}) {
  return <mesh castShadow receiveShadow position={at} scale={size} rotation={[0, 0, tilt]} material={material}>
    <sphereGeometry args={[1, 28, 18]} />
  </mesh>;
}

export default function ImageSculptedSheep({ id, profile }: { id: string; profile: Profile }) {
  const { kind } = profile;
  const surfaceMap = useTexture('./sculpt-surfaces/' + id + '.jpg');
  surfaceMap.colorSpace = SRGBColorSpace;
  const jade = kind === 'jade';
  const bronze = kind === 'bronze';
  const style = styles[kind];
  const glaze = profile.color ?? style.body;
  const accent = profile.accent ?? style.horn;
  const hoof = profile.hooves ?? (profile.color && jade ? glaze : style.hoof);
  const lift = profile.lift ?? 0;
  const crouch = profile.reclined ? .19 : 0;
  const hornSize = profile.horn ?? 1;
  const glazedDesign = id === 'r16' || id === 'r17';
  const vessel = id === 'r18';
  const materials = useMemo(() => {
    const finish = { metalness: bronze ? .49 : style.metal, roughness: style.rough, clearcoat: bronze ? .16 : .68, clearcoatRoughness: .22 };
    return {
      body: new MeshPhysicalMaterial({ ...finish, color: glaze }),
      surface: new MeshPhysicalMaterial({ ...finish, map: surfaceMap, bumpMap: surfaceMap, bumpScale: bronze ? .012 : .003, vertexColors: true, flatShading: false }),
      horn: new MeshPhysicalMaterial({ ...finish, color: accent }),
      hoof: new MeshPhysicalMaterial({ ...finish, color: hoof }),
      eye: new MeshPhysicalMaterial({ ...finish, color: jade ? '#f4dfba' : '#272416' }),
      glint: new MeshPhysicalMaterial({ color: '#fff1cf', roughness: .25 }),
      gold: new MeshPhysicalMaterial({ ...finish, color: style.line }),
    };
  }, [style, bronze, jade, glaze, accent, hoof, surfaceMap]);

  const body = useMemo(() => {
    const geometry = new IcosahedronGeometry(1, bronze ? 12 : 7);
    const positions = geometry.attributes.position;
    const color = new Color(0xffffff);
    const colors = new Float32Array(positions.count * 3);
    const shade = new Color();
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      geometry.attributes.uv.setXY(i, .5 + .47 * x, .5 + .46 * y);
      const vein = Math.sin(16 * (x + y * .35) + 3 * Math.sin(z * 5));
      const mottling = Math.sin(x * 37 + z * 29) * Math.sin(y * 46 - z * 17);
      shade.copy(color).multiplyScalar(1 + vein * (jade ? .035 : .064) + mottling * (jade ? .024 : .09));
      shade.toArray(colors, i * 3);
    }
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    return geometry;
  }, [style, bronze, jade, glaze, accent, hoof, surfaceMap]);

  const center = .83 + lift - crouch;
  const width = (bronze ? .79 : .88) * (profile.length ?? 1);
  const height = (bronze ? .60 : .56) * (profile.bulk ?? 1);
  const depth = .49;
  const sidePoint = (x: number, y: number, side: number): Point =>
    [x, center + y, side * (depth * Math.sqrt(Math.max(0, 1 - (x / width) ** 2 - (y / height) ** 2)) + .008)];

  return <group rotation={[0, -Math.PI / 2, 0]}>
    <mesh castShadow receiveShadow geometry={body} material={materials.surface} position={[0, center, 0]} scale={[width, height, depth]} />
    <group position={[0, lift - crouch, 0]}><Oval at={[-.52, 1.04, 0]} size={[.34, .51, .33]} material={materials.body} tilt={jade ? .32 : .14} />
    <Oval at={[-.72, jade ? 1.52 : 1.39, 0]} size={[.38, .28, .29]} material={id === 'r4' ? materials.horn : materials.body} tilt={jade ? -.51 : -.14} />
    <Oval at={[-.96, jade ? 1.59 : 1.38, 0]} size={[.22, .165, .215]} material={id === 'r4' ? materials.horn : materials.body} tilt={jade ? -.46 : -.12} />
    </group>
    {profile.tail && <Oval at={[width * .93, center + .22, 0]} size={[.13, .125, .115]} material={materials.body} tilt={.45} />}
    {[-1, 1].map(side => {
      const headY = jade ? 1.57 : 1.44;
      const hornPoints: Point[] = Array.from({ length: 43 }, (_, i) => {
        const t = i / 42;
        if (id === 'r8') return [-.54 + t * .99, 1.66 + .17 * Math.cos(t * 4.7) + .34 * t ** 5, side * (.23 + .13 * Math.sin(t * 2.8))];
        const angle = 2.88 - t * 6.65;
        const radius = (bronze ? .33 : .275) * hornSize * (1 - .69 * t);
        return [-.43 + Math.cos(angle) * radius, 1.57 + Math.sin(angle) * radius, side * (.24 + .10 * Math.sin(t * 2.7))];
      });
      return <group key={side}>
        {[-.48, .49].map(x => <group key={x} position={[x, 0, side * .255]}>
          <Oval at={[0, .41 + lift / 1.5 - crouch, 0]} size={[profile.reclined ? .22 : .18, .27 + lift / 2 - crouch / 3, .15]} material={materials.body} />
          <Oval at={[0, .212 + lift / 2 - crouch / 3, 0]} size={[.12, .195 + lift / 2 - crouch / 3, .115]} material={materials.body} />
          <Oval at={[0, .076, 0]} size={[.132, .076, .12]} material={materials.hoof} />
          {bronze && <Line color={style.line} points={Array.from({ length: 13 }, (_, i) => {
            const a = i / 12 * 2 * Math.PI;
            return [.111 * Math.cos(a), .139, .11 * Math.sin(a)];
          })} />}
        </group>)}
        <group position={[0, lift - crouch, 0]}><Oval at={[-.73, headY, side * .282]} size={[.076, .065, .026]} material={materials.gold} />
        <Oval at={[-.734, headY, side * .304]} size={[.053, .047, .021]} material={materials.eye} />
        <Oval at={[-1.056, headY + .023, side * .146]} size={[.034, .022, .014]} material={materials.gold} />
        <Line color={style.line} points={[[-1.156, headY - .043, side * .058], [-1.105, headY - .09, side * .166], [-1.013, headY - .101, side * .214], [-.912, headY - .075, side * .214]]} />
        {jade && <Oval at={[-.50, 1.42, side * .282]} size={[.084, .175, .055]} material={materials.horn} tilt={-.31} />}
        <Horn points={hornPoints} base={jade ? .112 : bronze ? .115 : .083} material={materials.horn} />
        {(!jade || id !== 'r8') && <>
          <Oval at={[-.56, headY - .07, side * .285]} size={[.094, .056, .115]} material={materials.body} tilt={-.22} />
          <Oval at={[-.574, headY - .062, side * .364]} size={[.055, .029, .037]} material={materials.horn} tilt={-.22} />
        </>}
        {!jade && <Oval at={[-.751, headY + .017, side * .323]} size={[.014, .013, .008]} material={materials.glint} />}
        <Line color={style.line} radius={jade ? .004 : .006} points={[
          [-.825, headY + .048, side * .263], [-.782, headY + .082, side * .279],
          [-.73, headY + .089, side * .28], [-.676, headY + .058, side * .276],
        ]} />
        {jade && profile.etched && Array.from({ length: 14 }, (_, i) => {
          const x = -.79 + i * .026;
          return <Line key={i} radius={.0038} color={style.line} points={Array.from({ length: 9 }, (_, j) => {
            const y = 1.38 - j * (.064 - i * .0018);
            const dx = x + j * .013;
            const z = .33 * Math.sqrt(Math.max(.01, 1 - ((dx + .52) / .36) ** 2 - ((y - 1.04) / .53) ** 2));
            return [dx, y, side * (z + .009)];
          })} />;
        })}
        </group>
        {(id === 'r9' || id === 'r11') && [-.28, .34].map((x, i) =>
          <Line key={x} color={id === 'r11' ? '#a99571' : '#eee8da'} radius={.008}
            points={Array.from({ length: 25 }, (_, j) => {
              const t = j / 24;
              const a = t * Math.PI * 3.4 + i * .65;
              const r = .206 * (1 - .89 * t);
              return sidePoint(x + Math.cos(a) * r, .07 + Math.sin(a) * r, side);
            })} />)}
        {vessel && <>
          <Line color="#b49d5f" radius={.011} points={Array.from({ length: 19 }, (_, i) => {
            const t = i / 18 * Math.PI * 2;
            return sidePoint(-.21 + .09 * Math.cos(t), -.10 + .083 * Math.sin(t), side);
          })} />
          <Oval at={[.28, 1.35, side * .19]} size={[.15, .06, .082]} material={materials.horn} tilt={.2} />
          {[0, 1, 2].map(i => <Oval key={i} at={[.22 + i * .06, 1.402 + Math.sin(i) * .014, side * .19]} size={[.031, .014, .025]} material={materials.hoof} />)}
        </>}
        {glazedDesign && Array.from({ length: id === 'r16' ? 17 : 11 }, (_, i) => {
          const blue = id === 'r16';
          return <Line key={i} color={blue ? accent : '#aba67c'} radius={blue ? .014 : .008}
            points={Array.from({ length: 13 }, (_, j) => {
              const t = j / 12;
              if (blue) return sidePoint(-.64 + i * .075 + .17 * t, -.29 + .58 * t + .025 * Math.sin(i + 7 * t), side);
              const angle = Math.PI * t;
              return sidePoint(.11 + i * .038 + .061 * Math.sin(angle), -.34 + .63 * t, side);
            })} />;
        })}
        {id === 'r17' && [-.36, .48].map(x => <Line key={x} color="#b3ae83" points={Array.from({ length: 27 }, (_, i) => {
          const theta = i / 26 * 2 * Math.PI;
          return sidePoint(x + .16 * Math.cos(theta), -.075 + .23 * Math.sin(theta), side);
        })} />)}
      </group>;
    })}
  </group>;
}


type Placement = [id: string, x: number, z: number, heading: number, scale: number, name?: string];

export function ImageSculptedFlock({ placements, ground }: {
  placements: readonly Placement[];
  ground: (x: number, z: number) => number;
}) {
  return <group name="ImageSculptedFlock">{placements.map(([id, x, z, heading, scale, name]) => {
    const profile = sculptedSheepProfiles[id];
    return profile && <group key={id} name={name ?? `Sheep_${id}`} userData={{ relicId: id }}
      position={[x, ground(x, z), z]} rotation={[0, heading, 0]} scale={scale}>
      <ImageSculptedSheep id={id} profile={profile} />
    </group>;
  })}</group>;
}
