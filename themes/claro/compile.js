// Script to process all the less files and convert them to CSS files
// Run from dijit/themes/claro like:
//
//	$ node compile.js

var fs = require('fs'),		// file system access
	path = require('path'),	// get directory from file name
	less = require('less');	// less processor

var options = {
	compress: false
};

var allFiles = [].concat(
		fs.readdirSync("."),
		fs.readdirSync("form").map(function(fname){ return "form/"+fname; }),
		fs.readdirSync("layout").map(function(fname){ return "layout/"+fname; })
	),
	lessFiles = allFiles.filter(function(name){ return name && name != "variables.less" && /\.less$/.test(name); });

lessFiles.forEach(function(fname){
	console.log("=== " + fname);
	fs.readFile(fname, 'utf-8', function(e, data){
		if(e){
			console.error("lessc: " + e.message);
			process.exit(1);
		}

		less.render(data, {
			paths: [path.dirname(fname)],
			compress: options.compress,
			filename: fname
		}).then(function(output){
			fs.writeFileSync(fname.replace('.less', '.css'), output.css, "utf8");
		}, function(err){
			console.error("lessc: " + err.message);
			process.exit(1);
		});
	});
});
