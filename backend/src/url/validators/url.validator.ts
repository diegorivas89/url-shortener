import { Injectable } from '@nestjs/common';

@Injectable()
export class UrlValidatorService {
  /**
   * Comprehensive URL validation
   */
  validateUrl(url: string): { isValid: boolean; errors: string[]; normalizedUrl?: string } {
    const errors: string[] = [];
    
    if (!url || typeof url !== 'string') {
      errors.push('URL must be a non-empty string');
      return { isValid: false, errors };
    }

    // Trim whitespace
    const trimmedUrl = url.trim();
    
    if (trimmedUrl.length === 0) {
      errors.push('URL cannot be empty');
      return { isValid: false, errors };
    }

    // Check minimum length
    if (trimmedUrl.length < 10) {
      errors.push('URL is too short');
    }

    // Check maximum length
    if (trimmedUrl.length > 2048) {
      errors.push('URL is too long (maximum 2048 characters)');
    }

    // Check for protocol
    if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
      errors.push('URL must start with http:// or https://');
    }

    // Check for valid protocol
    if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
      const protocol = trimmedUrl.split('://')[0];
      if (protocol !== 'http' && protocol !== 'https') {
        errors.push('Only HTTP and HTTPS protocols are allowed');
      }
    }

    // Check for domain structure
    try {
      const urlObj = new URL(trimmedUrl);
      
      // Validate hostname
      if (!urlObj.hostname || urlObj.hostname.length === 0) {
        errors.push('Invalid hostname');
      }

      // Check for valid TLD (Top Level Domain)
      const hostnameParts = urlObj.hostname.split('.');
      if (hostnameParts.length < 2) {
        errors.push('URL must have a valid domain structure (e.g., example.com)');
      }

      // Check TLD length
      const tld = hostnameParts[hostnameParts.length - 1];
      if (tld.length < 2 || tld.length > 6) {
        errors.push('Invalid top-level domain');
      }

      // Check for valid characters in hostname
      const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
      if (!hostnameRegex.test(urlObj.hostname)) {
        errors.push('Hostname contains invalid characters');
      }

      // Check for IP addresses (optional - you might want to allow these)
      const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      if (ipRegex.test(urlObj.hostname)) {
        errors.push('IP addresses are not allowed. Please use a domain name');
      }

      // Check for localhost
      if (urlObj.hostname === 'localhost' || urlObj.hostname.startsWith('127.')) {
        errors.push('Localhost and local IP addresses are not allowed');
      }

      // Check for private IP ranges
      const privateIpRanges = [
        /^10\./,
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
        /^192\.168\./
      ];
      
      if (privateIpRanges.some(range => range.test(urlObj.hostname))) {
        errors.push('Private IP addresses are not allowed');
      }

    } catch (error) {
      errors.push('Invalid URL format');
    }

    // Check for suspicious patterns
    const suspiciousPatterns = [
      /javascript:/i,
      /data:/i,
      /vbscript:/i,
      /file:/i,
      /ftp:/i,
      /mailto:/i,
      /tel:/i
    ];

    if (suspiciousPatterns.some(pattern => pattern.test(trimmedUrl))) {
      errors.push('This type of URL is not allowed for security reasons');
    }

    // Normalize URL if valid
    let normalizedUrl: string | undefined;
    if (errors.length === 0) {
      try {
        const urlObj = new URL(trimmedUrl);
        // Remove trailing slash from pathname if it's just the root
        if (urlObj.pathname === '/') {
          urlObj.pathname = '';
        }
        normalizedUrl = urlObj.toString();
      } catch (error) {
        errors.push('Failed to normalize URL');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      normalizedUrl
    };
  }

  /**
   * Check if URL is accessible (optional - can be used for additional validation)
   */
  async checkUrlAccessibility(url: string): Promise<{ isAccessible: boolean; statusCode?: number; error?: string }> {
    try {
      const response = await fetch(url, { 
        method: 'HEAD'
      });
      
      return {
        isAccessible: response.ok,
        statusCode: response.status
      };
    } catch (error) {
      return {
        isAccessible: false,
        error: error.message
      };
    }
  }
}
