<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>Sitemap — UneBio</title>
<link rel="icon" href="/images/favicon.ico" sizes="any"/>
<link rel="icon" href="/images/favicon.svg" type="image/svg+xml"/>
<style>
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 2rem; color: #1a1a1a; }
h1 { display: flex; align-items: center; gap: .5rem; font-size: 1.25rem; margin-bottom: 0; }
h1 img { width: 24px; height: 24px; }
p.count { color: #666; font-size: .875rem; margin-top: .25rem; }
table { border-collapse: collapse; width: 100%; margin-top: 1rem; }
th, td { text-align: left; padding: .5rem .75rem; border-bottom: 1px solid #e5e5e5; font-size: .875rem; }
th { color: #666; font-weight: 600; }
a { color: #2563eb; text-decoration: none; word-break: break-all; }
a:hover { text-decoration: underline; }
</style>
</head>
<body>
<h1><img src="/images/favicon.svg" alt=""/> Sitemap</h1>
<p class="count"><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/> URLs</p>
<table>
<tr><th>URL</th><th>Fréquence</th><th>Priorité</th></tr>
<xsl:for-each select="sitemap:urlset/sitemap:url">
<tr>
<td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td>
<td><xsl:value-of select="sitemap:changefreq"/></td>
<td><xsl:value-of select="sitemap:priority"/></td>
</tr>
</xsl:for-each>
</table>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
