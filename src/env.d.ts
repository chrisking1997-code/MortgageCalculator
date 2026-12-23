/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    /** Text for the current page and language, keyed by data-i18n. Set in the page frontmatter. */
    i18n?: Record<string, string>;
  }
}
