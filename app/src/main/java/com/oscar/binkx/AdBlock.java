package com.oscar.binkx;

/** Basic ad & tracker blocker (same list as Binkx for Windows). */
final class AdBlock {
    private static final String[] LIST = {
        "doubleclick.net", "googlesyndication.com", "googleadservices.com", "adservice.google.com", "google-analytics.com",
        "adnxs.com", "taboola.com", "outbrain.com", "criteo.com", "criteo.net", "scorecardresearch.com", "quantserve.com",
        "amazon-adsystem.com", "ads-twitter.com", "adsrvr.org", "rubiconproject.com", "pubmatic.com", "openx.net",
        "casalemedia.com", "moatads.com", "adform.net", "smartadserver.com", "yieldmo.com", "teads.tv", "zedo.com",
        "popads.net", "propellerads.com", "hotjar.com", "mouseflow.com", "adcolony.com", "media.net", "bidswitch.net",
        "sharethrough.com", "33across.com", "indexww.com", "contextweb.com", "lijit.com", "sovrn.com", "gumgum.com",
        "analytics.tiktok.com", "ads.linkedin.com", "bat.bing.com", "clarity.ms", "unityads.unity3d.com", "applovin.com"
    };
    private AdBlock() { }
    static boolean blocks(String host) {
        if (host == null) return false;
        host = host.toLowerCase();
        for (String d : LIST) if (host.equals(d) || host.endsWith("." + d)) return true;
        return false;
    }
}
