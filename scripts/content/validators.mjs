/**
 * The contract's validators by collection name, for Node scripts. Same
 * compiled functions the browser uses (lib/content/validators.generated.mjs).
 */

import * as generated from "../../lib/content/validators.generated.mjs";

export const validators = {
  products: generated.validate_products,
  kits: generated.validate_kits,
  lab: generated.validate_lab,
  practices: generated.validate_practices,
  "bootcamp-projects": generated.validate_bootcamp_projects,
  security: generated.validate_security,
  home: generated.validate_home,
  portfolio: generated.validate_portfolio,
  "portfolio-page": generated.validate_portfolio_page,
  services: generated.validate_services,
  pages: generated.validate_pages,
  site: generated.validate_site,
  nfc: generated.validate_nfc,
  bootcamp: generated.validate_bootcamp,
  schools: generated.validate_schools,
  studio: generated.validate_studio,
};
