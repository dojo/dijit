define(["doh/main", "dojo/_base/array", "dijit/_editor/plugins/ViewSource"], function(doh, array, ViewSource){
	var plugin = new ViewSource({});

	doh.register("editor.ViewSource_filter", [
		function eventHandlerWithNewline(){	// #208
			var html = '<button onclick="\nwindow.marker = 1" ondblclick="window.marker = 2">x</button>';
			doh.is('<button>x</button>', plugin._filter(html));
		},
		function eventHandlerWithoutQuotes(){
			var html = '<img src=x.png onerror=window.marker=1>';
			doh.is('<img src="x.png">', plugin._filter(html));
		},
		function eventHandlerInTemplate(){
			var html = '<template><img src=x.png onerror=window.marker=1></template>';
			doh.is('<template><img src="x.png"></template>', plugin._filter(html));
		},
		function javascriptUrlInFormAction(){	// #209
			var html = '<form action="javascript:window.marker = 1"> <input type="submit" value="submit" /> </form>';
			doh.is('<form> <input type="submit" value="submit"> </form>', plugin._filter(html));
		},
		function javascriptUrlWithoutQuotes(){
			var html = '<a href=javascript:window.marker=1>x</a>';
			doh.is('<a>x</a>', plugin._filter(html));
		},
		function javascriptUrlWithCharacterReference(){
			var html = '<a href="&#106;avascript:window.marker = 1">x</a>';
			doh.is('<a>x</a>', plugin._filter(html));
		},
		function javascriptUrlWithTabsAndNewlines(){
			// Use a character reference so the HTML parser preserves the carriage return.
			array.forEach(["\t", "\n", "&#13;"], function(separator){
				var html = '<a href="java' + separator + 'script:">x</a>';
				doh.is('<a>x</a>', plugin._filter(html), html);
			});
		},
		function javascriptUrlInSvg(){
			var html = '<svg><a xlink:href="javascript:window.marker = 1"><text>x</text></a></svg>';
			doh.is('<svg><a><text>x</text></a></svg>', plugin._filter(html));
		},
		function javascriptUrlInSvgAnimation(){
			var html = '<svg><a><animate attributeName="href" values="x;javascript:window.marker = 1"/>' +
				'<text>x</text></a></svg>';
			doh.is('<svg><a><animate attributeName="href"></animate><text>x</text></a></svg>', plugin._filter(html));
		},
		function noscript(){
			// With scripts enabled, the editor parses the noscript content as text up to
			// </noscript>, so the img below becomes a real element there.
			var html = '<noscript><p title="</noscript><img src=x.png onerror=window.marker=1>"></p></noscript>';
			doh.is("", plugin._filter(html));
		},
		function scriptAndUnclosedIframe(){
			var html = '<script>window.marker = 1</script><iframe src="http://example.com/">';
			doh.is('', plugin._filter(html));
		},
		function formFieldsNamedLikeProperties(){
			// A form's fields hide its properties: form.attributes is the input here.
			array.forEach(["attributes", "firstChild", "nextSibling", "nodeName", "nodeType", "localName",
					"removeAttributeNode", "removeChild"], function(name){
				var html = '<form onclick="x()"><b onclick="x()">a</b><input name="' + name + '"></form>' +
					'<p onclick="x()">b</p>';
				doh.is('<form><b>a</b><input name="' + name + '"></form><p>b</p>', plugin._filter(html), name);
			});
		},
		function markupDroppedByTheParser(){
			// The parser drops these tags, so they must not come back with the original HTML.
			doh.is("<p>a</p>", plugin._filter('<body onload="x()"><p>a</p>'));
			doh.is("a", plugin._filter('<tr onclick="x()"><td>a</td></tr>'));
			doh.is("<p>a</p>", plugin._filter('<p>a</p><script src="x.js"'));
		},
		function nestedFormChangesWhenParsedAgain(){
			// At first the <img> is only text inside of the <style>.  When the filtered HTML is parsed again,
			// the inner <form> is dropped, the <style> ends earlier, and the <img> becomes a real element.
			var html = '<form><math><mtext></form><form><mglyph><style></math><img src=x onerror=x()>';
			doh.is('<form><math><mtext><mglyph><style></style></mglyph></mtext></math><img src="x"></form>',
				plugin._filter(html));
		},
		function tableChangesWhenParsedAgain(){
			// Same as above, but here the parser moves the <mglyph> out of the <table>.
			var html = '<math><mtext><table><mglyph><style></math><img src=x onerror=x()>';
			doh.is('<math><mtext><mglyph><style></style></mglyph></mtext></math><img src="x"><table></table>',
				plugin._filter(html));
		},
		function comments(){
			doh.is("<p>a</p><p>b</p>", plugin._filter("<p>a</p><!-- Hello,\n this is a comment! --><p>b</p>"));
		},
		function safeContentIsKept(){
			var html = '<p style="color: red">Hello <b>world</b> <a href="https://example.com/">link</a> ' +
				'<img src="a.png" alt="on the go"></p>';
			doh.is(html, plugin._filter(html));
		},
		function unchangedHtmlIsKeptAsIs(){
			// Nothing to remove: the HTML comes back as it was, not as the browser would serialize it.
			var html = '<p>line<br />break &nbsp;<img src="a.png" alt="" /></p>';
			doh.is(html, plugin._filter(html));
		},
		function textIsKept(){
			// The regular expressions used to cut "onclick=..." out of the text itself.
			var html = '<p>The onclick="x" text and the javascript: word stay.</p>';
			doh.is(html, plugin._filter(html));
		},
		function optionsAreIndependent(){
			var html = '<script>x()</script><!--c--><iframe></iframe><p onclick="x()">a</p>';
			doh.is('<script>x()</script><p>a</p>', new ViewSource({stripScripts: false})._filter(html));
			doh.is('<!--c--><p>a</p>', new ViewSource({stripComments: false})._filter(html));
			doh.is('<iframe></iframe><p>a</p>', new ViewSource({stripIFrames: false})._filter(html));
			doh.is('<p onclick="x()">a</p>', new ViewSource({stripEventHandlers: false})._filter(html));
		},
		function flagsTurnFiltersOff(){
			var off = new ViewSource({stripScripts: false, stripComments: false, stripIFrames: false,
					stripEventHandlers: false}),
				html = '<script>var x;</script><!--c--><iframe src="a.html"></iframe>' +
					'<img src="a.png" onclick="x()">';
			doh.is(html, off._filter(html));
		}
	]);
});
