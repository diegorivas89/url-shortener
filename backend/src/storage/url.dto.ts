/**
 * URL DTO
 * @param originalUrl - The original URL
 * @param shortCode - The short code to create the URL for
 * @param createdAt - The date the URL was created
 * @param updatedAt - The date the URL was updated
 */
export class UrlDto {
  constructor(
    public originalUrl: string,
    public shortCode: string,
    public createdAt: Date,
    public updatedAt: Date
  ) {}
}