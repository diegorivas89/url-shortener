import { IsUrl, IsNotEmpty, Matches, Validate } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUrlDto {
  @IsNotEmpty({ message: 'URL is required' })
  @Transform(({ value }) => {
    // Ensure URL has protocol
    if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
      return `https://${value}`;
    }
    return value;
  })
  @IsUrl(
    { 
      require_protocol: true,
      require_valid_protocol: true,
      protocols: ['http', 'https'],
      require_tld: true,
      allow_underscores: false,
      allow_trailing_dot: false,
      allow_protocol_relative_urls: false
    }, 
    { 
      message: 'Please provide a valid URL with http:// or https:// protocol' 
    }
  )
  @Matches(
    /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
    { 
      message: 'URL format is invalid. Please provide a valid URL like https://example.com' 
    }
  )
  originalUrl: string;
}
