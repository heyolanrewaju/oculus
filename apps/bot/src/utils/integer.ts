export class Integer {
  private static readonly cache = new Map<string, Intl.NumberFormat>();

  private static getFormatter(
    locale: string,
    options: Intl.NumberFormatOptions,
  ): Intl.NumberFormat {
    const key = `${locale}|${JSON.stringify(options)}`;
    let formatter = Integer.cache.get(key);
    if (!formatter) {
      formatter = new Intl.NumberFormat(locale, {
        compactDisplay: "short",
        ...options,
        // Enforced last so callers cannot break the method's contract.
        notation: "compact",
      });
      Integer.cache.set(key, formatter);
    }
    return formatter;
  }

  constructor(private readonly value: number) {
    if (!Number.isFinite(value)) {
      throw new TypeError(`Integer requires a finite number, received: ${value}`);
    }
  }

  static of(value: number): Integer {
    return new Integer(value);
  }

  toCompact(
    locale: string = "en-US",
    options: Intl.NumberFormatOptions = {},
  ): string {
    return Integer.getFormatter(locale, options).format(this.value);
  }

  valueOf(): number {
    return this.value;
  }

  toString(): string {
    return String(this.value);
  }

  toJSON(): number {
    return this.value;
  }
}
