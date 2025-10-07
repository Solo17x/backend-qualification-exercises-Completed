import crypto from "crypto";

let PROCESS_RANDOM = crypto.randomBytes(4); // 4-byte random once per process
let COUNTER = crypto.randomBytes(3).readUIntBE(0, 3); // random 3-byte start counter

export class ObjectId {
  private data: Buffer;

  constructor(type: number, timestamp: number) {
    // 1 byte → type
    const typeBuf = Buffer.alloc(1);
    typeBuf.writeUInt8(type);

    // 6 bytes → timestamp (ms since Unix epoch)
    const timeBuf = Buffer.alloc(6);
    const timeBig = BigInt(timestamp);
    const temp = Buffer.alloc(8);
    temp.writeBigUInt64BE(timeBig);
    temp.copy(timeBuf, 0, 2, 8); // copy last 6 bytes

    // 4 bytes → random (fixed per process)
    const randomBuf = PROCESS_RANDOM;

    // 3 bytes → counter (increments and wraps)
    COUNTER = (COUNTER + 1) % 0xffffff;
    const counterBuf = Buffer.alloc(3);
    counterBuf.writeUIntBE(COUNTER, 0, 3);

    // Combine all parts into one buffer
    this.data = Buffer.concat([typeBuf, timeBuf, randomBuf, counterBuf]);
  }

  static generate(type?: number): ObjectId {
    return new ObjectId(type ?? 0, Date.now());
  }

  toString(encoding?: "hex" | "base64"): string {
    return this.data.toString(encoding ?? "hex");
  }
}
