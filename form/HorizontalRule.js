define([
	"dojo/_base/declare", // declare
	"dojo/dom-construct", // domConstruct.create
	"../_Widget",
	"../_TemplatedMixin"
], function(declare, domConstruct, _Widget, _TemplatedMixin){

	// module:
	//		dijit/form/HorizontalRule

	return declare("dijit.form.HorizontalRule", [_Widget, _TemplatedMixin], {
		// summary:
		//		Hash marks for `dijit/form/HorizontalSlider`

		templateString: '<div class="dijitRuleContainer dijitRuleContainerH"></div>',

		// count: Integer
		//		Number of hash marks to generate
		count: 3,

		// container: String
		//		For HorizontalSlider, this is either "topDecoration" or "bottomDecoration",
		//		and indicates whether this rule goes above or below the slider.
		container: "containerNode",

		// ruleStyle: String
		//		CSS style to apply to individual hash marks
		ruleStyle: "",

		// _markClass: [protected] String
		//		CSS classes of the node for each position
		_markClass: "dijitRuleMark dijitRuleMarkH",

		// _positionProperty: [protected] String
		//		CSS property that holds the position
		_positionProperty: "left",

		_createMark: function(/*Number*/ pos /*===== , ndx =====*/){
			// summary:
			//		Creates the hash mark at the given position (a percentage)
			this._placeMark(pos, this.ruleStyle);
		},

		_placeMark: function(/*Number*/ pos, /*String*/ css){
			// summary:
			//		Creates the node for a position and returns it.
			//		Sets the style on the node rather than in HTML, because a Content Security Policy without
			//		'unsafe-inline' in style-src blocks style attributes.
			var node = domConstruct.create("div", { "class": this._markClass }, this.domNode);
			node.style.cssText = this._positionProperty + ":" + pos + "%;" + css;
			return node;
		},

		// _isHorizontal: [protected extension] Boolean
		//		VerticalRule will override this...
		_isHorizontal: true,

		buildRendering: function(){
			this.inherited(arguments);

			if(this.count == 1){
				this._createMark(50, 0);
			}else{
				var i;
				var interval = 100 / (this.count - 1);
				if(!this._isHorizontal || this.isLeftToRight()){
					this._createMark(0, 0);
					for(i = 1; i < this.count - 1; i++){
						this._createMark(interval * i, i);
					}
					this._createMark(100, this.count - 1);
				}else{
					this._createMark(100, 0);
					for(i = 1; i < this.count - 1; i++){
						this._createMark(100 - interval * i, i);
					}
					this._createMark(0, this.count - 1);
				}
			}
		}
	});
});
