/** The admin's one stylesheet. It uses the site's colours and the device's own font. */
export const css = `
*{box-sizing:border-box}
body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#0b0b0c;background:#f5f5f6}
a{color:#b8000c;text-underline-offset:3px}
:focus-visible{outline:3px solid #0b0b0c;outline-offset:2px}
header{background:#0b0b0c;color:#fff;border-bottom:4px solid #d7000f}
.bar{max-width:1280px;margin:auto;padding:12px 24px;display:flex;flex-wrap:wrap;gap:8px 28px;align-items:center}
header a{color:#fff;text-decoration:none;padding:6px 0;display:inline-block}
header :focus-visible{outline-color:#fff}
nav{display:flex;flex-wrap:wrap;gap:4px 20px}
header nav a:hover,header [aria-current]{box-shadow:inset 0 -2px #fff}
.who{margin-left:auto;color:#c9c9ce}.who a{margin-left:12px;text-decoration:underline}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;padding:8px;z-index:1}
main{max-width:1280px;margin:auto;padding:28px 24px 64px}
h1{font-size:1.75rem;line-height:1.2;margin:0 0 16px}h2{font-size:1.15rem;margin:0 0 16px}
section,.filters,.scroll,details{background:#fff;border:1px solid #dcdce0;border-radius:12px}
section,details{padding:20px;margin-bottom:20px}
.narrow{max-width:640px;margin-top:20px}
.columns{display:grid;gap:20px;align-items:start}
@media(min-width:900px){.columns{grid-template-columns:1fr 1fr}}
.filters{display:grid;gap:12px;padding:16px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));align-items:end}
.filters .field{margin:0}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0}
.field{margin-bottom:16px}label{font-weight:600;display:block}
small{display:block;color:#55555c;font-size:.875rem}
input:not([type=checkbox]),select,textarea{width:100%;font:inherit;color:inherit;background:#fff;padding:9px 11px;margin-top:4px;border:1px solid #85858d;border-radius:8px;min-height:44px}
[aria-invalid]{border-color:#b8000c!important}
.error{color:#b8000c;font-weight:600;font-size:.9rem}
.tick{display:flex;gap:10px;align-items:center;margin-bottom:16px}.tick input{width:22px;height:22px;accent-color:#d7000f}
button{font:inherit;font-weight:600;min-height:44px;padding:9px 20px;border:1px solid #d7000f;border-radius:999px;background:#d7000f;color:#fff;cursor:pointer}
button:hover{background:#a8000b}
.plain{background:#fff;color:#0b0b0c;border-color:#0b0b0c}.plain:hover{background:#ececef}
.danger{background:#0b0b0c;border-color:#0b0b0c}.danger:hover{background:#333}
.link{background:none;border:0;color:#b8000c;text-decoration:underline;padding:0 4px;min-height:24px;font-weight:400}.link:hover{background:none}
.scroll{overflow-x:auto;position:relative}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:11px 14px;border-bottom:1px solid #ececef;vertical-align:top}
th{font-size:.875rem;color:#55555c;white-space:nowrap}tr:last-child td{border-bottom:0}
td:first-child{white-space:nowrap;font-weight:600}.acts{white-space:nowrap}.acts form{display:inline}
.tag{display:inline-block;white-space:nowrap;padding:1px 10px;border-radius:999px;background:#ececef;font-size:.9rem}
.submitted{background:#fde4e6;color:#8a0009}.won{background:#dff3e4;color:#0b5227}
.notice,.problem,.empty{padding:14px 18px;border-radius:12px;background:#fff;border:1px solid #dcdce0}
.notice{border-left:5px solid #0b6b32}.problem{border-left:5px solid #d7000f;margin-bottom:20px}.problem ul{margin:6px 0 0;padding-left:20px}
dl{margin:0}dl div{padding:9px 0;border-top:1px solid #ececef}dl div:first-child{border:0}dt{color:#55555c;font-size:.9rem}dd{margin:0;overflow-wrap:anywhere}
.message{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}.notes{list-style:none;padding:0}.notes li{padding:10px 0;border-bottom:1px solid #ececef}
summary{cursor:pointer;font-weight:600}details form{margin-top:16px}
.tiles{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.tile{display:block;padding:18px;background:#fff;border:1px solid #dcdce0;border-radius:12px;color:#0b0b0c;text-decoration:none}.tile:hover{border-color:#d7000f}.tile small{margin-top:4px}
.button{display:inline-block;font-weight:600;padding:9px 20px;border-radius:999px;background:#d7000f;border:1px solid #d7000f;color:#fff;text-decoration:none}.button.plain{background:#fff;color:#0b0b0c;border-color:#0b0b0c}
.plain-list{list-style:none;margin:0;padding:0}.plain-list li{padding:10px 0;border-top:1px solid #ececef}.plain-list li:first-child{border:0}.plain-list form{display:inline}
.wide{max-width:820px}td.wrap{white-space:normal;min-width:220px}.review{background:#fff1cc;color:#5c4100}
.thumb{display:block;max-width:220px;max-height:160px;margin-bottom:8px;border:1px solid #dcdce0;border-radius:8px}
.compare td{width:42%;min-width:240px;font-weight:400!important;white-space:normal!important}
.pages{gap:16px;margin-top:16px}
.hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
`;
