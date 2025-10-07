export type Value =
  | null
  | string
  | number
  | boolean
  | undefined
  | Date
  | Buffer
  | Set<Value>
  | Map<string, Value>
  | Value[]
  | { [key: string]: Value };

export function serialize(value: Value): any {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return { __t: 'Date', __v: value.getTime() };
  if (Buffer.isBuffer(value)) return { __t: 'Buffer', __v: Array.from(value.values()) };
  if (value instanceof Set) return { __t: 'Set', __v: Array.from(value).map(v => serialize(v as Value)) };
  if (value instanceof Map)
    return { __t: 'Map', __v: Array.from(value.entries()).map(([k, v]) => [k, serialize(v as Value)]) };

  if (Array.isArray(value)) return value.map(v => serialize(v as Value));

  const obj: Record<string, any> = {};
  for (const [k, v] of Object.entries(value)) obj[k] = serialize(v as Value);
  return obj;
}

export function deserialize(value: any): Value {
  if (value === null || typeof value !== 'object') return value;
  if (value.__t === 'Date') return new Date(value.__v);
  if (value.__t === 'Buffer') return Buffer.from(value.__v);
  if (value.__t === 'Set') return new Set(value.__v.map((v: any) => deserialize(v)));
  if (value.__t === 'Map') return new Map(value.__v.map(([k, v]: [string, any]) => [k, deserialize(v)]));

  if (Array.isArray(value)) return value.map(v => deserialize(v));
  const obj: Record<string, any> = {};
  for (const [k, v] of Object.entries(value)) obj[k] = deserialize(v);
  return obj;
}
