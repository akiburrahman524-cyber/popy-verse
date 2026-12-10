// ---------------------------------------------------------------------------
// Single source of truth for the site's brand name, tagline and public URL.
// To rename the site: change `name` (and `nameBn`, the Bangla form) here, then
// run `node build.js .` before publishing. Nothing else needs editing.
// ---------------------------------------------------------------------------
(function(root){
var B={
  name:      "IELTS Life Skills",
  short:     "IELTS Life Skills",
  tagline:   "A1 · B1 · English Practice",
  nameBn:    "আইইএলটিএস লাইফ স্কিলস",
  siteUrl:   "https://popyverse.pages.dev",
  themeColor:"#23257a"
};
if(typeof module!=="undefined"&&module.exports){module.exports=B}
root.BRAND=B;
})(typeof window!=="undefined"?window:globalThis);
