import { Injectable } from '@nestjs/common';
import { nanoid } from 'nanoid';

@Injectable()
export class HashService {
  constructor() {}

  async createHash(): Promise<string> {
    return nanoid(8);
  }

}
