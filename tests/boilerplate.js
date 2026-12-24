// module:
//		dijit/tests/boilerplate
// description:
//		A <script src="boilerplate.js"> on your test page will:
//
//		- load claro or a specified theme
//		- load the loader (i.e. define the require() method)
//
//		By URL flags you can specify the theme,
//		and optionally enable RTL (right to left) mode, and/or dj_a11y (high-
//		contrast/image off emulation) ... probably not a genuine test for a11y.
//
//		With data-strict-csp="true" on the <script> tag, the page gets a Content Security Policy that blocks
//		inline styles: <style> elements and style attributes in HTML (templates, innerHTML).  Styles set through
//		node.style still work.  The policy applies to what comes after the <script> tag.  Register the
//		noBlockedStyles test below as the last one of such a page.
//
//		You should NOT be using this in a production environment.  Include
//		your css and set your classes manually:
//
//		<link rel="stylesheet" href="dijit/themes/claro/document.css"/>
//		<link id="themeStyles" rel="stylesheet" href="dijit/themes/claro/claro.css"/>
//		<script type="text/javascript" src="dojo/dojo.js"></script>
//		...
//		<body class="claro">

var dir = "",
	theme = "claro",
	testMode = null,
	strictCsp = false;

dojoConfig = {
	async: true,
	isDebug: true,
	locale: "en-us"
};

// Parse the URL, get parameters
if(window.location.href.indexOf("?") > -1){
	var str = window.location.href.substr(window.location.href.indexOf("?")+1).split(/#/);
	var ary  = str[0].split(/&/);
	for(var i = 0; i < ary.length; i++){
		var split = ary[i].split("="),
			key = split[0],
			value = (split[1]||'').replace(/[^\w]/g, "");	// replace() to prevent XSS attack
		switch(key){
			case "locale":
				// locale string | null
				dojoConfig.locale = value;
				break;
			case "dir":
				// rtl | null
				dir = value;
				break;
			case "theme":
				// tundra | soria | nihilo | claro | null
				theme = /null|none/.test(value) ? null : value;
				break;
			case "a11y":
				if(value){ testMode = "dj_a11y"; }
				break;
		}
	}
}

// Find the <script src="boilerplate.js"> tag, to get test directory and data-dojo-config argument
var scripts = document.getElementsByTagName("script"), script, testDir;
for(i = 0; script = scripts[i]; i++){
	var src = script.getAttribute("src"),
		match = src && src.match(/(.*|^)boilerplate\.js/i);
	if(match){
		// Sniff location of dijit/tests directory relative to this test file.   testDir will be an empty string if it's
		// the same directory, or a string including a slash, ex: "../", if the test is in a subdirectory.
		testDir = match[1];

		strictCsp = script.getAttribute("data-strict-csp") == "true";

		// Sniff configuration on attribute in script element.
		// Allows syntax like <script src="boilerplate.js data-dojo-config="parseOnLoad: true">, where the settings
		// specified override the default settings.
		var attr = script.getAttribute("data-dojo-config");
		if(attr){
			var overrides = eval("({ " + attr + " })");
			for(var key in overrides){
				dojoConfig[key] = overrides[key];
			}
		}
		break;
	}
}

// Styles that the policy of a page with data-strict-csp="true" blocked
var blockedStyles = [];

// Test that fails if the policy blocked a style.  Usage: doh.register("strict CSP", noBlockedStyles);
// It doesn't see styles blocked in an iframe, like the Editor's.
var noBlockedStyles = {
	name: "noBlockedStyles",
	timeout: 5000,
	runTest: function(){
		if(!("onsecuritypolicyviolation" in document)){
			console.log("Not checked: this browser has no onsecuritypolicyviolation");
			return;
		}

		// Have the policy block one style, to be sure that it's active
		document.createElement("div").innerHTML = "<p style='font-family: blocked-on-purpose'></p>";

		// Blocked styles are reported asynchronously
		var d = new doh.Deferred();
		setTimeout(d.getTestCallback(function(){
			doh.is(["font-family: blocked-on-purpose"], blockedStyles, "blocked styles");
		}), 200);
		return d;
	}
};

if(strictCsp){
	document.write('<meta http-equiv="Content-Security-Policy" content="style-src \'self\' \'report-sample\'"/>');
	if(document.addEventListener){
		document.addEventListener("securitypolicyviolation", function(e){
			blockedStyles.push(e.sample || e.blockedURI);
			console.log("Blocked style: " + (e.sample || e.blockedURI) + " (" + e.sourceFile + ":" + e.lineNumber + ")");
		});
	}
}

// Output the boilerplate text to load the theme CSS
if(theme){
	var themeDir = testDir + "../themes/" + theme + "/";
	document.write([
		theme == "claro" ? '<link rel="stylesheet" href="' + themeDir + 'document.css"/>' : "",
		'<link rel="stylesheet" href="' + testDir + 'css/dijitTests.css"/>',
		'<link id="themeStyles" rel="stylesheet" href="' + themeDir + theme + '.css"/>'
	].join("\n"));
}

// Output the boilerplate text to load the loader, and to do some initial manipulation when the page finishes loading
// For 2.0 this should be changed to require the loader (ex: requirejs) directly, rather than dojo.js.
document.write('<script type="text/javascript" src="' + testDir + '../../dojo/dojo.js"></script>');

// On IE9 the following inlined script will run before dojo has finished loading, leading to an error because require()
// isn't defined yet.  Workaround it by putting the code in a separate file.
//document.write('<script type="text/javascript">require(["dojo/domReady!"], boilerplateOnLoad);</script>');
document.write('<script type="text/javascript" src="' + testDir + 'boilerplateOnload.js"></script>');

function boilerplateOnLoad(){
	// This function is the first registered domReady() callback, allowing us to setup
	// theme stuff etc. before the widgets start instantiating.

	// theme (claro, tundra, etc.)
	if(theme){
		// Set <body> to point to the specified theme
		document.body.className = theme;
	}

	// a11y (flag for faux high-contrast testing)
	if(testMode){
		document.body.className += " " + testMode;
	}

	// BIDI
	if(dir == "rtl"){
		// set dir=rtl on <html> node
		document.body.parentNode.setAttribute("dir", "rtl");

		require(["dojo/query!css2", "dojo/NodeList-dom"], function(query){
			// pretend all the labels are in an RTL language, because
			// that affects how they lay out relative to inline form widgets
			query("label").attr("dir", "rtl");
		});
	}

	// parseOnLoad: true requires that the parser itself be loaded.
	if(dojoConfig.parseOnLoad){
		require(["dojo/parser"]);
	}
}
