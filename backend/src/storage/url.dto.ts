export class UrlDto {
  constructor(
    public originalUrl: string,
    public shortCode: string,
    public createdAt: Date,
    public updatedAt: Date
  ) {}
}