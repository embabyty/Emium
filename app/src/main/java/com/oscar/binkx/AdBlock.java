package com.oscar.binkx;

/** Ad & tracker blocker (same list as Binkx for Windows) + optional cosmetic filter that hides leftover ad boxes. */
final class AdBlock {
    private static final String[] LIST = {
        "doubleclick.net", "googlesyndication.com", "googleadservices.com", "adservice.google.com", "google-analytics.com",
        "adnxs.com", "taboola.com", "outbrain.com", "criteo.com", "criteo.net", "scorecardresearch.com", "quantserve.com",
        "amazon-adsystem.com", "ads-twitter.com", "adsrvr.org", "rubiconproject.com", "pubmatic.com", "openx.net",
        "casalemedia.com", "moatads.com", "adform.net", "smartadserver.com", "yieldmo.com", "teads.tv", "zedo.com",
        "popads.net", "propellerads.com", "hotjar.com", "mouseflow.com", "adcolony.com", "media.net", "bidswitch.net",
        "sharethrough.com", "33across.com", "indexww.com", "contextweb.com", "lijit.com", "sovrn.com", "gumgum.com",
        "analytics.tiktok.com", "ads.linkedin.com", "bat.bing.com", "clarity.ms", "unityads.unity3d.com", "applovin.com",
        "adsafeprotected.com", "doubleverify.com", "imasdk.googleapis.com", "pagead2.googlesyndication.com", "securepubads.g.doubleclick.net",
        "ads.yahoo.com", "advertising.com", "yieldlab.net", "smartclip.net", "spotxchange.com", "spotx.tv", "springserve.com", "tremorhub.com",
        "triplelift.com", "3lift.com", "undertone.com", "revcontent.com", "mgid.com", "adblade.com", "zergnet.com", "nativo.com", "kargo.com",
        "onetag-sys.com", "emxdgt.com", "districtm.io", "adtech.com", "adtechus.com", "everesttech.net", "demdex.net", "omtrdc.net",
        "krxd.net", "bluekai.com", "exelator.com", "rlcdn.com", "agkn.com", "mathtag.com", "turn.com", "tapad.com", "crwdcntrl.net",
        "adroll.com", "perfectaudience.com", "steelhousemedia.com", "quantcount.com", "chartbeat.com", "parsely.com", "newrelic.com",
        "segment.io", "mixpanel.com", "amplitude.com", "fullstory.com", "inspectlet.com", "luckyorange.com", "crazyegg.com",
        "pixel.facebook.com", "ads.pinterest.com", "ct.pinterest.com", "analytics.twitter.com",
        "static.ads-twitter.com", "sc-static.net", "tr.snapchat.com", "ads.reddit.com", "events.redditmedia.com", "adsymptotic.com",
        "pubmine.com", "ezoic.net", "ezojs.com", "mediavine.com", "adthrive.com", "raptive.com", "freestar.io", "pubnation.com",
        "admanmedia.com", "adkernel.com", "adition.com", "serving-sys.com", "flashtalking.com", "innovid.com", "eyeota.net", "id5-sync.com"
    };
    static final String COSMETIC_JS = "(()=>{if(document.getElementById('binkx-adhide'))return;const s=document.createElement('style');s.id='binkx-adhide';"
        + "s.textContent='.adsbygoogle,ins.adsbygoogle,[id^=\\'google_ads\\'],[id*=\\'div-gpt-ad\\'],[id*=\\'taboola\\'],[id*=\\'outbrain\\'],[class*=\\'taboola\\'],[class*=\\'OUTBRAIN\\'],"
        + ".ad-slot,.ad-banner,.ad-container,.ad-wrapper,.advert,.advertisement,[aria-label=\\'Advertisement\\'],[data-ad-slot],[data-google-query-id],iframe[src*=\\'doubleclick\\'],"
        + "iframe[id^=\\'google_ads_iframe\\']{display:none!important}';(document.head||document.documentElement).appendChild(s);})()";
    private AdBlock() { }
    static boolean blocks(String host) {
        if (host == null) return false;
        host = host.toLowerCase();
        for (String d : LIST) if (host.equals(d) || host.endsWith("." + d)) return true;
        return false;
    }
}
