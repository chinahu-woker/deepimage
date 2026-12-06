import { i as e, t } from "./rolldown-runtime-DArdT4gl.js";
import { n, t as r } from "./viewport-size-jgJgJXpB.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/common/unicode.js
var i = /* @__PURE__ */ new Set([
	65534,
	65535,
	131070,
	131071,
	196606,
	196607,
	262142,
	262143,
	327678,
	327679,
	393214,
	393215,
	458750,
	458751,
	524286,
	524287,
	589822,
	589823,
	655358,
	655359,
	720894,
	720895,
	786430,
	786431,
	851966,
	851967,
	917502,
	917503,
	983038,
	983039,
	1048574,
	1048575,
	1114110,
	1114111
]), a;
(function(e) {
	e[e.EOF = -1] = "EOF", e[e.NULL = 0] = "NULL", e[e.TABULATION = 9] = "TABULATION", e[e.CARRIAGE_RETURN = 13] = "CARRIAGE_RETURN", e[e.LINE_FEED = 10] = "LINE_FEED", e[e.FORM_FEED = 12] = "FORM_FEED", e[e.SPACE = 32] = "SPACE", e[e.EXCLAMATION_MARK = 33] = "EXCLAMATION_MARK", e[e.QUOTATION_MARK = 34] = "QUOTATION_MARK", e[e.AMPERSAND = 38] = "AMPERSAND", e[e.APOSTROPHE = 39] = "APOSTROPHE", e[e.HYPHEN_MINUS = 45] = "HYPHEN_MINUS", e[e.SOLIDUS = 47] = "SOLIDUS", e[e.DIGIT_0 = 48] = "DIGIT_0", e[e.DIGIT_9 = 57] = "DIGIT_9", e[e.SEMICOLON = 59] = "SEMICOLON", e[e.LESS_THAN_SIGN = 60] = "LESS_THAN_SIGN", e[e.EQUALS_SIGN = 61] = "EQUALS_SIGN", e[e.GREATER_THAN_SIGN = 62] = "GREATER_THAN_SIGN", e[e.QUESTION_MARK = 63] = "QUESTION_MARK", e[e.LATIN_CAPITAL_A = 65] = "LATIN_CAPITAL_A", e[e.LATIN_CAPITAL_Z = 90] = "LATIN_CAPITAL_Z", e[e.RIGHT_SQUARE_BRACKET = 93] = "RIGHT_SQUARE_BRACKET", e[e.GRAVE_ACCENT = 96] = "GRAVE_ACCENT", e[e.LATIN_SMALL_A = 97] = "LATIN_SMALL_A", e[e.LATIN_SMALL_Z = 122] = "LATIN_SMALL_Z";
})(a ||= {});
var o = {
	DASH_DASH: "--",
	CDATA_START: "[CDATA[",
	DOCTYPE: "doctype",
	SCRIPT: "script",
	PUBLIC: "public",
	SYSTEM: "system"
};
function s(e) {
	return e >= 55296 && e <= 57343;
}
function c(e) {
	return e >= 56320 && e <= 57343;
}
function l(e, t) {
	return (e - 55296) * 1024 + 9216 + t;
}
function u(e) {
	return e !== 32 && e !== 10 && e !== 13 && e !== 9 && e !== 12 && e >= 1 && e <= 31 || e >= 127 && e <= 159;
}
function d(e) {
	return e >= 64976 && e <= 65007 || i.has(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/common/error-codes.js
var f;
(function(e) {
	e.controlCharacterInInputStream = "control-character-in-input-stream", e.noncharacterInInputStream = "noncharacter-in-input-stream", e.surrogateInInputStream = "surrogate-in-input-stream", e.nonVoidHtmlElementStartTagWithTrailingSolidus = "non-void-html-element-start-tag-with-trailing-solidus", e.endTagWithAttributes = "end-tag-with-attributes", e.endTagWithTrailingSolidus = "end-tag-with-trailing-solidus", e.unexpectedSolidusInTag = "unexpected-solidus-in-tag", e.unexpectedNullCharacter = "unexpected-null-character", e.unexpectedQuestionMarkInsteadOfTagName = "unexpected-question-mark-instead-of-tag-name", e.invalidFirstCharacterOfTagName = "invalid-first-character-of-tag-name", e.unexpectedEqualsSignBeforeAttributeName = "unexpected-equals-sign-before-attribute-name", e.missingEndTagName = "missing-end-tag-name", e.unexpectedCharacterInAttributeName = "unexpected-character-in-attribute-name", e.unknownNamedCharacterReference = "unknown-named-character-reference", e.missingSemicolonAfterCharacterReference = "missing-semicolon-after-character-reference", e.unexpectedCharacterAfterDoctypeSystemIdentifier = "unexpected-character-after-doctype-system-identifier", e.unexpectedCharacterInUnquotedAttributeValue = "unexpected-character-in-unquoted-attribute-value", e.eofBeforeTagName = "eof-before-tag-name", e.eofInTag = "eof-in-tag", e.missingAttributeValue = "missing-attribute-value", e.missingWhitespaceBetweenAttributes = "missing-whitespace-between-attributes", e.missingWhitespaceAfterDoctypePublicKeyword = "missing-whitespace-after-doctype-public-keyword", e.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers = "missing-whitespace-between-doctype-public-and-system-identifiers", e.missingWhitespaceAfterDoctypeSystemKeyword = "missing-whitespace-after-doctype-system-keyword", e.missingQuoteBeforeDoctypePublicIdentifier = "missing-quote-before-doctype-public-identifier", e.missingQuoteBeforeDoctypeSystemIdentifier = "missing-quote-before-doctype-system-identifier", e.missingDoctypePublicIdentifier = "missing-doctype-public-identifier", e.missingDoctypeSystemIdentifier = "missing-doctype-system-identifier", e.abruptDoctypePublicIdentifier = "abrupt-doctype-public-identifier", e.abruptDoctypeSystemIdentifier = "abrupt-doctype-system-identifier", e.cdataInHtmlContent = "cdata-in-html-content", e.incorrectlyOpenedComment = "incorrectly-opened-comment", e.eofInScriptHtmlCommentLikeText = "eof-in-script-html-comment-like-text", e.eofInDoctype = "eof-in-doctype", e.nestedComment = "nested-comment", e.abruptClosingOfEmptyComment = "abrupt-closing-of-empty-comment", e.eofInComment = "eof-in-comment", e.incorrectlyClosedComment = "incorrectly-closed-comment", e.eofInCdata = "eof-in-cdata", e.absenceOfDigitsInNumericCharacterReference = "absence-of-digits-in-numeric-character-reference", e.nullCharacterReference = "null-character-reference", e.surrogateCharacterReference = "surrogate-character-reference", e.characterReferenceOutsideUnicodeRange = "character-reference-outside-unicode-range", e.controlCharacterReference = "control-character-reference", e.noncharacterCharacterReference = "noncharacter-character-reference", e.missingWhitespaceBeforeDoctypeName = "missing-whitespace-before-doctype-name", e.missingDoctypeName = "missing-doctype-name", e.invalidCharacterSequenceAfterDoctypeName = "invalid-character-sequence-after-doctype-name", e.duplicateAttribute = "duplicate-attribute", e.nonConformingDoctype = "non-conforming-doctype", e.missingDoctype = "missing-doctype", e.misplacedDoctype = "misplaced-doctype", e.endTagWithoutMatchingOpenElement = "end-tag-without-matching-open-element", e.closingOfElementWithOpenChildElements = "closing-of-element-with-open-child-elements", e.disallowedContentInNoscriptInHead = "disallowed-content-in-noscript-in-head", e.openElementsLeftAfterEof = "open-elements-left-after-eof", e.abandonedHeadElementChild = "abandoned-head-element-child", e.misplacedStartTagForHeadElement = "misplaced-start-tag-for-head-element", e.nestedNoscriptInHead = "nested-noscript-in-head", e.eofInElementThatCanContainOnlyText = "eof-in-element-that-can-contain-only-text";
})(f ||= {});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/tokenizer/preprocessor.js
var p = 65536, m = class {
	constructor(e) {
		this.handler = e, this.html = "", this.pos = -1, this.lastGapPos = -2, this.gapStack = [], this.skipNextNewLine = !1, this.lastChunkWritten = !1, this.endOfChunkHit = !1, this.bufferWaterline = p, this.isEol = !1, this.lineStartPos = 0, this.droppedBufferSize = 0, this.line = 1, this.lastErrOffset = -1;
	}
	get col() {
		return this.pos - this.lineStartPos + Number(this.lastGapPos !== this.pos);
	}
	get offset() {
		return this.droppedBufferSize + this.pos;
	}
	getError(e, t) {
		let { line: n, col: r, offset: i } = this, a = r + t, o = i + t;
		return {
			code: e,
			startLine: n,
			endLine: n,
			startCol: a,
			endCol: a,
			startOffset: o,
			endOffset: o
		};
	}
	_err(e) {
		this.handler.onParseError && this.lastErrOffset !== this.offset && (this.lastErrOffset = this.offset, this.handler.onParseError(this.getError(e, 0)));
	}
	_addGap() {
		this.gapStack.push(this.lastGapPos), this.lastGapPos = this.pos;
	}
	_processSurrogate(e) {
		if (this.pos !== this.html.length - 1) {
			let t = this.html.charCodeAt(this.pos + 1);
			if (c(t)) return this.pos++, this._addGap(), l(e, t);
		} else if (!this.lastChunkWritten) return this.endOfChunkHit = !0, a.EOF;
		return this._err(f.surrogateInInputStream), e;
	}
	willDropParsedChunk() {
		return this.pos > this.bufferWaterline;
	}
	dropParsedChunk() {
		this.willDropParsedChunk() && (this.html = this.html.substring(this.pos), this.lineStartPos -= this.pos, this.droppedBufferSize += this.pos, this.pos = 0, this.lastGapPos = -2, this.gapStack.length = 0);
	}
	write(e, t) {
		this.html.length > 0 ? this.html += e : this.html = e, this.endOfChunkHit = !1, this.lastChunkWritten = t;
	}
	insertHtmlAtCurrentPos(e) {
		this.html = this.html.substring(0, this.pos + 1) + e + this.html.substring(this.pos + 1), this.endOfChunkHit = !1;
	}
	startsWith(e, t) {
		if (this.pos + e.length > this.html.length) return this.endOfChunkHit = !this.lastChunkWritten, !1;
		if (t) return this.html.startsWith(e, this.pos);
		for (let t = 0; t < e.length; t++) if ((this.html.charCodeAt(this.pos + t) | 32) !== e.charCodeAt(t)) return !1;
		return !0;
	}
	peek(e) {
		let t = this.pos + e;
		if (t >= this.html.length) return this.endOfChunkHit = !this.lastChunkWritten, a.EOF;
		let n = this.html.charCodeAt(t);
		return n === a.CARRIAGE_RETURN ? a.LINE_FEED : n;
	}
	advance() {
		if (this.pos++, this.isEol && (this.isEol = !1, this.line++, this.lineStartPos = this.pos), this.pos >= this.html.length) return this.endOfChunkHit = !this.lastChunkWritten, a.EOF;
		let e = this.html.charCodeAt(this.pos);
		return e === a.CARRIAGE_RETURN ? (this.isEol = !0, this.skipNextNewLine = !0, a.LINE_FEED) : e === a.LINE_FEED && (this.isEol = !0, this.skipNextNewLine) ? (this.line--, this.skipNextNewLine = !1, this._addGap(), this.advance()) : (this.skipNextNewLine = !1, s(e) && (e = this._processSurrogate(e)), this.handler.onParseError === null || e > 31 && e < 127 || e === a.LINE_FEED || e === a.CARRIAGE_RETURN || e > 159 && e < 64976 || this._checkForProblematicCharacters(e), e);
	}
	_checkForProblematicCharacters(e) {
		u(e) ? this._err(f.controlCharacterInInputStream) : d(e) && this._err(f.noncharacterInInputStream);
	}
	retreat(e) {
		for (this.pos -= e; this.pos < this.lastGapPos;) this.lastGapPos = this.gapStack.pop(), this.pos--;
		this.isEol = !1;
	}
}, h;
(function(e) {
	e[e.CHARACTER = 0] = "CHARACTER", e[e.NULL_CHARACTER = 1] = "NULL_CHARACTER", e[e.WHITESPACE_CHARACTER = 2] = "WHITESPACE_CHARACTER", e[e.START_TAG = 3] = "START_TAG", e[e.END_TAG = 4] = "END_TAG", e[e.COMMENT = 5] = "COMMENT", e[e.DOCTYPE = 6] = "DOCTYPE", e[e.EOF = 7] = "EOF", e[e.HIBERNATION = 8] = "HIBERNATION";
})(h ||= {});
function g(e, t) {
	for (let n = e.attrs.length - 1; n >= 0; n--) if (e.attrs[n].name === t) return e.attrs[n].value;
	return null;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/generated/decode-data-html.js
var _ = /* #__PURE__ */ new Uint16Array(/* #__PURE__ */ "ᵁ<Õıʊҝջאٵ۞ޢߖࠏ੊ઑඡ๭༉༦჊ረዡᐕᒝᓃᓟᔥ\0\0\0\0\0\0ᕫᛍᦍᰒᷝ὾⁠↰⊍⏀⏻⑂⠤⤒ⴈ⹈⿎〖㊺㘹㞬㣾㨨㩱㫠㬮ࠀEMabcfglmnoprstu\\bfms¦³¹ÈÏlig耻Æ䃆P耻&䀦cute耻Á䃁reve;䄂Āiyx}rc耻Â䃂;䐐r;쀀𝔄rave耻À䃀pha;䎑acr;䄀d;橓Āgp¡on;䄄f;쀀𝔸plyFunction;恡ing耻Å䃅Ācs¾Ãr;쀀𝒜ign;扔ilde耻Ã䃃ml耻Ä䃄ЀaceforsuåûþėĜĢħĪĀcrêòkslash;或Ŷöø;櫧ed;挆y;䐑ƀcrtąċĔause;戵noullis;愬a;䎒r;쀀𝔅pf;쀀𝔹eve;䋘còēmpeq;扎܀HOacdefhilorsuōőŖƀƞƢƵƷƺǜȕɳɸɾcy;䐧PY耻©䂩ƀcpyŝŢźute;䄆Ā;iŧŨ拒talDifferentialD;慅leys;愭ȀaeioƉƎƔƘron;䄌dil耻Ç䃇rc;䄈nint;戰ot;䄊ĀdnƧƭilla;䂸terDot;䂷òſi;䎧rcleȀDMPTǇǋǑǖot;抙inus;抖lus;投imes;抗oĀcsǢǸkwiseContourIntegral;戲eCurlyĀDQȃȏoubleQuote;思uote;怙ȀlnpuȞȨɇɕonĀ;eȥȦ户;橴ƀgitȯȶȺruent;扡nt;戯ourIntegral;戮ĀfrɌɎ;愂oduct;成nterClockwiseContourIntegral;戳oss;樯cr;쀀𝒞pĀ;Cʄʅ拓ap;才րDJSZacefiosʠʬʰʴʸˋ˗ˡ˦̳ҍĀ;oŹʥtrahd;椑cy;䐂cy;䐅cy;䐏ƀgrsʿ˄ˇger;怡r;憡hv;櫤Āayː˕ron;䄎;䐔lĀ;t˝˞戇a;䎔r;쀀𝔇Āaf˫̧Ācm˰̢riticalȀADGT̖̜̀̆cute;䂴oŴ̋̍;䋙bleAcute;䋝rave;䁠ilde;䋜ond;拄ferentialD;慆Ѱ̽\0\0\0͔͂\0Ѕf;쀀𝔻ƀ;DE͈͉͍䂨ot;惜qual;扐blèCDLRUVͣͲ΂ϏϢϸontourIntegraìȹoɴ͹\0\0ͻ»͉nArrow;懓Āeo·ΤftƀARTΐΖΡrrow;懐ightArrow;懔eåˊngĀLRΫτeftĀARγιrrow;柸ightArrow;柺ightArrow;柹ightĀATϘϞrrow;懒ee;抨pɁϩ\0\0ϯrrow;懑ownArrow;懕erticalBar;戥ǹABLRTaВЪаўѿͼrrowƀ;BUНОТ憓ar;椓pArrow;懵reve;䌑eft˒к\0ц\0ѐightVector;楐eeVector;楞ectorĀ;Bљњ憽ar;楖ightǔѧ\0ѱeeVector;楟ectorĀ;BѺѻ懁ar;楗eeĀ;A҆҇护rrow;憧ĀctҒҗr;쀀𝒟rok;䄐ࠀNTacdfglmopqstuxҽӀӄӋӞӢӧӮӵԡԯԶՒ՝ՠեG;䅊H耻Ð䃐cute耻É䃉ƀaiyӒӗӜron;䄚rc耻Ê䃊;䐭ot;䄖r;쀀𝔈rave耻È䃈ement;戈ĀapӺӾcr;䄒tyɓԆ\0\0ԒmallSquare;旻erySmallSquare;斫ĀgpԦԪon;䄘f;쀀𝔼silon;䎕uĀaiԼՉlĀ;TՂՃ橵ilde;扂librium;懌Āci՗՚r;愰m;橳a;䎗ml耻Ë䃋Āipժկsts;戃onentialE;慇ʀcfiosօֈ֍ֲ׌y;䐤r;쀀𝔉lledɓ֗\0\0֣mallSquare;旼erySmallSquare;斪Ͱֺ\0ֿ\0\0ׄf;쀀𝔽All;戀riertrf;愱cò׋؀JTabcdfgorstר׬ׯ׺؀ؒؖ؛؝أ٬ٲcy;䐃耻>䀾mmaĀ;d׷׸䎓;䏜reve;䄞ƀeiy؇،ؐdil;䄢rc;䄜;䐓ot;䄠r;쀀𝔊;拙pf;쀀𝔾eater̀EFGLSTصلَٖٛ٦qualĀ;Lؾؿ扥ess;招ullEqual;执reater;檢ess;扷lantEqual;橾ilde;扳cr;쀀𝒢;扫ЀAacfiosuڅڋږڛڞڪھۊRDcy;䐪Āctڐڔek;䋇;䁞irc;䄤r;愌lbertSpace;愋ǰگ\0ڲf;愍izontalLine;攀Āctۃۅòکrok;䄦mpńېۘownHumðįqual;扏܀EJOacdfgmnostuۺ۾܃܇܎ܚܞܡܨ݄ݸދޏޕcy;䐕lig;䄲cy;䐁cute耻Í䃍Āiyܓܘrc耻Î䃎;䐘ot;䄰r;愑rave耻Ì䃌ƀ;apܠܯܿĀcgܴܷr;䄪inaryI;慈lieóϝǴ݉\0ݢĀ;eݍݎ戬Āgrݓݘral;戫section;拂isibleĀCTݬݲomma;恣imes;恢ƀgptݿރވon;䄮f;쀀𝕀a;䎙cr;愐ilde;䄨ǫޚ\0ޞcy;䐆l耻Ï䃏ʀcfosuެ޷޼߂ߐĀiyޱ޵rc;䄴;䐙r;쀀𝔍pf;쀀𝕁ǣ߇\0ߌr;쀀𝒥rcy;䐈kcy;䐄΀HJacfosߤߨ߽߬߱ࠂࠈcy;䐥cy;䐌ppa;䎚Āey߶߻dil;䄶;䐚r;쀀𝔎pf;쀀𝕂cr;쀀𝒦րJTaceflmostࠥࠩࠬࡐࡣ঳সে্਷ੇcy;䐉耻<䀼ʀcmnpr࠷࠼ࡁࡄࡍute;䄹bda;䎛g;柪lacetrf;愒r;憞ƀaeyࡗ࡜ࡡron;䄽dil;䄻;䐛Āfsࡨ॰tԀACDFRTUVarࡾࢩࢱࣦ࣠ࣼयज़ΐ४Ānrࢃ࢏gleBracket;柨rowƀ;BR࢙࢚࢞憐ar;懤ightArrow;懆eiling;挈oǵࢷ\0ࣃbleBracket;柦nǔࣈ\0࣒eeVector;楡ectorĀ;Bࣛࣜ懃ar;楙loor;挊ightĀAV࣯ࣵrrow;憔ector;楎Āerँगeƀ;AVउऊऐ抣rrow;憤ector;楚iangleƀ;BEतथऩ抲ar;槏qual;抴pƀDTVषूौownVector;楑eeVector;楠ectorĀ;Bॖॗ憿ar;楘ectorĀ;B॥०憼ar;楒ightáΜs̀EFGLSTॾঋকঝঢভqualGreater;拚ullEqual;扦reater;扶ess;檡lantEqual;橽ilde;扲r;쀀𝔏Ā;eঽা拘ftarrow;懚idot;䄿ƀnpw৔ਖਛgȀLRlr৞৷ਂਐeftĀAR০৬rrow;柵ightArrow;柷ightArrow;柶eftĀarγਊightáοightáϊf;쀀𝕃erĀLRਢਬeftArrow;憙ightArrow;憘ƀchtਾੀੂòࡌ;憰rok;䅁;扪Ѐacefiosuਗ਼੝੠੷੼અઋ઎p;椅y;䐜Ādl੥੯iumSpace;恟lintrf;愳r;쀀𝔐nusPlus;戓pf;쀀𝕄cò੶;䎜ҀJacefostuણધભીଔଙඑ඗ඞcy;䐊cute;䅃ƀaey઴હાron;䅇dil;䅅;䐝ƀgswે૰଎ativeƀMTV૓૟૨ediumSpace;怋hiĀcn૦૘ë૙eryThiî૙tedĀGL૸ଆreaterGreateòٳessLesóੈLine;䀊r;쀀𝔑ȀBnptଢନଷ଺reak;恠BreakingSpace;䂠f;愕ڀ;CDEGHLNPRSTV୕ୖ୪୼஡௫ఄ౞಄ದ೘ൡඅ櫬Āou୛୤ngruent;扢pCap;扭oubleVerticalBar;戦ƀlqxஃஊ஛ement;戉ualĀ;Tஒஓ扠ilde;쀀≂̸ists;戄reater΀;EFGLSTஶஷ஽௉௓௘௥扯qual;扱ullEqual;쀀≧̸reater;쀀≫̸ess;批lantEqual;쀀⩾̸ilde;扵umpń௲௽ownHump;쀀≎̸qual;쀀≏̸eĀfsఊధtTriangleƀ;BEచఛడ拪ar;쀀⧏̸qual;括s̀;EGLSTవశ఼ౄోౘ扮qual;扰reater;扸ess;쀀≪̸lantEqual;쀀⩽̸ilde;扴estedĀGL౨౹reaterGreater;쀀⪢̸essLess;쀀⪡̸recedesƀ;ESಒಓಛ技qual;쀀⪯̸lantEqual;拠ĀeiಫಹverseElement;戌ghtTriangleƀ;BEೋೌ೒拫ar;쀀⧐̸qual;拭ĀquೝഌuareSuĀbp೨೹setĀ;E೰ೳ쀀⊏̸qual;拢ersetĀ;Eഃആ쀀⊐̸qual;拣ƀbcpഓതൎsetĀ;Eഛഞ쀀⊂⃒qual;抈ceedsȀ;ESTലള഻െ抁qual;쀀⪰̸lantEqual;拡ilde;쀀≿̸ersetĀ;E൘൛쀀⊃⃒qual;抉ildeȀ;EFT൮൯൵ൿ扁qual;扄ullEqual;扇ilde;扉erticalBar;戤cr;쀀𝒩ilde耻Ñ䃑;䎝܀Eacdfgmoprstuvලෂ෉෕ෛ෠෧෼ขภยา฿ไlig;䅒cute耻Ó䃓Āiy෎ීrc耻Ô䃔;䐞blac;䅐r;쀀𝔒rave耻Ò䃒ƀaei෮ෲ෶cr;䅌ga;䎩cron;䎟pf;쀀𝕆enCurlyĀDQฎบoubleQuote;怜uote;怘;橔Āclวฬr;쀀𝒪ash耻Ø䃘iŬื฼de耻Õ䃕es;樷ml耻Ö䃖erĀBP๋๠Āar๐๓r;怾acĀek๚๜;揞et;掴arenthesis;揜Ҁacfhilors๿ງຊຏຒດຝະ໼rtialD;戂y;䐟r;쀀𝔓i;䎦;䎠usMinus;䂱Āipຢອncareplanåڝf;愙Ȁ;eio຺ູ໠໤檻cedesȀ;EST່້໏໚扺qual;檯lantEqual;扼ilde;找me;怳Ādp໩໮uct;戏ortionĀ;aȥ໹l;戝Āci༁༆r;쀀𝒫;䎨ȀUfos༑༖༛༟OT耻\"䀢r;쀀𝔔pf;愚cr;쀀𝒬؀BEacefhiorsu༾གྷཇའཱིྦྷྪྭ႖ႩႴႾarr;椐G耻®䂮ƀcnrཎནབute;䅔g;柫rĀ;tཛྷཝ憠l;椖ƀaeyཧཬཱron;䅘dil;䅖;䐠Ā;vླྀཹ愜erseĀEUྂྙĀlq྇ྎement;戋uilibrium;懋pEquilibrium;楯r»ཹo;䎡ghtЀACDFTUVa࿁࿫࿳ဢဨၛႇϘĀnr࿆࿒gleBracket;柩rowƀ;BL࿜࿝࿡憒ar;懥eftArrow;懄eiling;按oǵ࿹\0စbleBracket;柧nǔည\0နeeVector;楝ectorĀ;Bဝသ懂ar;楕loor;挋Āerိ၃eƀ;AVဵံြ抢rrow;憦ector;楛iangleƀ;BEၐၑၕ抳ar;槐qual;抵pƀDTVၣၮၸownVector;楏eeVector;楜ectorĀ;Bႂႃ憾ar;楔ectorĀ;B႑႒懀ar;楓Āpuႛ႞f;愝ndImplies;楰ightarrow;懛ĀchႹႼr;愛;憱leDelayed;槴ڀHOacfhimoqstuფჱჷჽᄙᄞᅑᅖᅡᅧᆵᆻᆿĀCcჩხHcy;䐩y;䐨FTcy;䐬cute;䅚ʀ;aeiyᄈᄉᄎᄓᄗ檼ron;䅠dil;䅞rc;䅜;䐡r;쀀𝔖ortȀDLRUᄪᄴᄾᅉownArrow»ОeftArrow»࢚ightArrow»࿝pArrow;憑gma;䎣allCircle;战pf;쀀𝕊ɲᅭ\0\0ᅰt;戚areȀ;ISUᅻᅼᆉᆯ斡ntersection;抓uĀbpᆏᆞsetĀ;Eᆗᆘ抏qual;抑ersetĀ;Eᆨᆩ抐qual;抒nion;抔cr;쀀𝒮ar;拆ȀbcmpᇈᇛሉላĀ;sᇍᇎ拐etĀ;Eᇍᇕqual;抆ĀchᇠህeedsȀ;ESTᇭᇮᇴᇿ扻qual;檰lantEqual;扽ilde;承Tháྌ;我ƀ;esሒሓሣ拑rsetĀ;Eሜም抃qual;抇et»ሓրHRSacfhiorsሾቄ቉ቕ቞ቱቶኟዂወዑORN耻Þ䃞ADE;愢ĀHc቎ቒcy;䐋y;䐦Ābuቚቜ;䀉;䎤ƀaeyብቪቯron;䅤dil;䅢;䐢r;쀀𝔗Āeiቻ኉ǲኀ\0ኇefore;戴a;䎘Ācn኎ኘkSpace;쀀  Space;怉ldeȀ;EFTካኬኲኼ戼qual;扃ullEqual;扅ilde;扈pf;쀀𝕋ipleDot;惛Āctዖዛr;쀀𝒯rok;䅦ૡዷጎጚጦ\0ጬጱ\0\0\0\0\0ጸጽ፷ᎅ\0᏿ᐄᐊᐐĀcrዻጁute耻Ú䃚rĀ;oጇገ憟cir;楉rǣጓ\0጖y;䐎ve;䅬Āiyጞጣrc耻Û䃛;䐣blac;䅰r;쀀𝔘rave耻Ù䃙acr;䅪Ādiፁ፩erĀBPፈ፝Āarፍፐr;䁟acĀekፗፙ;揟et;掵arenthesis;揝onĀ;P፰፱拃lus;抎Āgp፻፿on;䅲f;쀀𝕌ЀADETadps᎕ᎮᎸᏄϨᏒᏗᏳrrowƀ;BDᅐᎠᎤar;椒ownArrow;懅ownArrow;憕quilibrium;楮eeĀ;AᏋᏌ报rrow;憥ownáϳerĀLRᏞᏨeftArrow;憖ightArrow;憗iĀ;lᏹᏺ䏒on;䎥ing;䅮cr;쀀𝒰ilde;䅨ml耻Ü䃜ҀDbcdefosvᐧᐬᐰᐳᐾᒅᒊᒐᒖash;披ar;櫫y;䐒ashĀ;lᐻᐼ抩;櫦Āerᑃᑅ;拁ƀbtyᑌᑐᑺar;怖Ā;iᑏᑕcalȀBLSTᑡᑥᑪᑴar;戣ine;䁼eparator;杘ilde;所ThinSpace;怊r;쀀𝔙pf;쀀𝕍cr;쀀𝒱dash;抪ʀcefosᒧᒬᒱᒶᒼirc;䅴dge;拀r;쀀𝔚pf;쀀𝕎cr;쀀𝒲Ȁfiosᓋᓐᓒᓘr;쀀𝔛;䎞pf;쀀𝕏cr;쀀𝒳ҀAIUacfosuᓱᓵᓹᓽᔄᔏᔔᔚᔠcy;䐯cy;䐇cy;䐮cute耻Ý䃝Āiyᔉᔍrc;䅶;䐫r;쀀𝔜pf;쀀𝕐cr;쀀𝒴ml;䅸ЀHacdefosᔵᔹᔿᕋᕏᕝᕠᕤcy;䐖cute;䅹Āayᕄᕉron;䅽;䐗ot;䅻ǲᕔ\0ᕛoWidtè૙a;䎖r;愨pf;愤cr;쀀𝒵௡ᖃᖊᖐ\0ᖰᖶᖿ\0\0\0\0ᗆᗛᗫᙟ᙭\0ᚕ᚛ᚲᚹ\0ᚾcute耻á䃡reve;䄃̀;Ediuyᖜᖝᖡᖣᖨᖭ戾;쀀∾̳;房rc耻â䃢te肻´̆;䐰lig耻æ䃦Ā;r²ᖺ;쀀𝔞rave耻à䃠ĀepᗊᗖĀfpᗏᗔsym;愵èᗓha;䎱ĀapᗟcĀclᗤᗧr;䄁g;樿ɤᗰ\0\0ᘊʀ;adsvᗺᗻᗿᘁᘇ戧nd;橕;橜lope;橘;橚΀;elmrszᘘᘙᘛᘞᘿᙏᙙ戠;榤e»ᘙsdĀ;aᘥᘦ戡ѡᘰᘲᘴᘶᘸᘺᘼᘾ;榨;榩;榪;榫;榬;榭;榮;榯tĀ;vᙅᙆ戟bĀ;dᙌᙍ抾;榝Āptᙔᙗh;戢»¹arr;捼Āgpᙣᙧon;䄅f;쀀𝕒΀;Eaeiop዁ᙻᙽᚂᚄᚇᚊ;橰cir;橯;扊d;手s;䀧roxĀ;e዁ᚒñᚃing耻å䃥ƀctyᚡᚦᚨr;쀀𝒶;䀪mpĀ;e዁ᚯñʈilde耻ã䃣ml耻ä䃤Āciᛂᛈoninôɲnt;樑ࠀNabcdefiklnoprsu᛭ᛱᜰ᜼ᝃᝈ᝸᝽០៦ᠹᡐᜍ᤽᥈ᥰot;櫭Ācrᛶ᜞kȀcepsᜀᜅᜍᜓong;扌psilon;䏶rime;怵imĀ;e᜚᜛戽q;拍Ŷᜢᜦee;抽edĀ;gᜬᜭ挅e»ᜭrkĀ;t፜᜷brk;掶Āoyᜁᝁ;䐱quo;怞ʀcmprtᝓ᝛ᝡᝤᝨausĀ;eĊĉptyv;榰séᜌnoõēƀahwᝯ᝱ᝳ;䎲;愶een;扬r;쀀𝔟g΀costuvwឍឝឳេ៕៛៞ƀaiuបពរðݠrc;旯p»፱ƀdptឤឨឭot;樀lus;樁imes;樂ɱឹ\0\0ើcup;樆ar;昅riangleĀdu៍្own;施p;斳plus;樄eåᑄåᒭarow;植ƀako៭ᠦᠵĀcn៲ᠣkƀlst៺֫᠂ozenge;槫riangleȀ;dlr᠒᠓᠘᠝斴own;斾eft;旂ight;斸k;搣Ʊᠫ\0ᠳƲᠯ\0ᠱ;斒;斑4;斓ck;斈ĀeoᠾᡍĀ;qᡃᡆ쀀=⃥uiv;쀀≡⃥t;挐Ȁptwxᡙᡞᡧᡬf;쀀𝕓Ā;tᏋᡣom»Ꮜtie;拈؀DHUVbdhmptuvᢅᢖᢪᢻᣗᣛᣬ᣿ᤅᤊᤐᤡȀLRlrᢎᢐᢒᢔ;敗;敔;敖;敓ʀ;DUduᢡᢢᢤᢦᢨ敐;敦;敩;敤;敧ȀLRlrᢳᢵᢷᢹ;敝;敚;敜;教΀;HLRhlrᣊᣋᣍᣏᣑᣓᣕ救;敬;散;敠;敫;敢;敟ox;槉ȀLRlrᣤᣦᣨᣪ;敕;敒;攐;攌ʀ;DUduڽ᣷᣹᣻᣽;敥;敨;攬;攴inus;抟lus;択imes;抠ȀLRlrᤙᤛᤝ᤟;敛;敘;攘;攔΀;HLRhlrᤰᤱᤳᤵᤷ᤻᤹攂;敪;敡;敞;攼;攤;攜Āevģ᥂bar耻¦䂦Ȁceioᥑᥖᥚᥠr;쀀𝒷mi;恏mĀ;e᜚᜜lƀ;bhᥨᥩᥫ䁜;槅sub;柈Ŭᥴ᥾lĀ;e᥹᥺怢t»᥺pƀ;Eeįᦅᦇ;檮Ā;qۜۛೡᦧ\0᧨ᨑᨕᨲ\0ᨷᩐ\0\0᪴\0\0᫁\0\0ᬡᬮ᭍᭒\0᯽\0ᰌƀcpr᦭ᦲ᧝ute;䄇̀;abcdsᦿᧀᧄ᧊᧕᧙戩nd;橄rcup;橉Āau᧏᧒p;橋p;橇ot;橀;쀀∩︀Āeo᧢᧥t;恁îړȀaeiu᧰᧻ᨁᨅǰ᧵\0᧸s;橍on;䄍dil耻ç䃧rc;䄉psĀ;sᨌᨍ橌m;橐ot;䄋ƀdmnᨛᨠᨦil肻¸ƭptyv;榲t脀¢;eᨭᨮ䂢räƲr;쀀𝔠ƀceiᨽᩀᩍy;䑇ckĀ;mᩇᩈ朓ark»ᩈ;䏇r΀;Ecefms᩟᩠ᩢᩫ᪤᪪᪮旋;槃ƀ;elᩩᩪᩭ䋆q;扗eɡᩴ\0\0᪈rrowĀlr᩼᪁eft;憺ight;憻ʀRSacd᪒᪔᪖᪚᪟»ཇ;擈st;抛irc;抚ash;抝nint;樐id;櫯cir;槂ubsĀ;u᪻᪼晣it»᪼ˬ᫇᫔᫺\0ᬊonĀ;eᫍᫎ䀺Ā;qÇÆɭ᫙\0\0᫢aĀ;t᫞᫟䀬;䁀ƀ;fl᫨᫩᫫戁îᅠeĀmx᫱᫶ent»᫩eóɍǧ᫾\0ᬇĀ;dኻᬂot;橭nôɆƀfryᬐᬔᬗ;쀀𝕔oäɔ脀©;sŕᬝr;愗Āaoᬥᬩrr;憵ss;朗Ācuᬲᬷr;쀀𝒸Ābpᬼ᭄Ā;eᭁᭂ櫏;櫑Ā;eᭉᭊ櫐;櫒dot;拯΀delprvw᭠᭬᭷ᮂᮬᯔ᯹arrĀlr᭨᭪;椸;椵ɰ᭲\0\0᭵r;拞c;拟arrĀ;p᭿ᮀ憶;椽̀;bcdosᮏᮐᮖᮡᮥᮨ截rcap;橈Āauᮛᮞp;橆p;橊ot;抍r;橅;쀀∪︀Ȁalrv᮵ᮿᯞᯣrrĀ;mᮼᮽ憷;椼yƀevwᯇᯔᯘqɰᯎ\0\0ᯒreã᭳uã᭵ee;拎edge;拏en耻¤䂤earrowĀlrᯮ᯳eft»ᮀight»ᮽeäᯝĀciᰁᰇoninôǷnt;戱lcty;挭ঀAHabcdefhijlorstuwz᰸᰻᰿ᱝᱩᱵᲊᲞᲬᲷ᳻᳿ᴍᵻᶑᶫᶻ᷆᷍rò΁ar;楥Ȁglrs᱈ᱍ᱒᱔ger;怠eth;愸òᄳhĀ;vᱚᱛ怐»ऊūᱡᱧarow;椏aã̕Āayᱮᱳron;䄏;䐴ƀ;ao̲ᱼᲄĀgrʿᲁr;懊tseq;橷ƀglmᲑᲔᲘ耻°䂰ta;䎴ptyv;榱ĀirᲣᲨsht;楿;쀀𝔡arĀlrᲳᲵ»ࣜ»သʀaegsv᳂͸᳖᳜᳠mƀ;oș᳊᳔ndĀ;ș᳑uit;晦amma;䏝in;拲ƀ;io᳧᳨᳸䃷de脀÷;o᳧ᳰntimes;拇nø᳷cy;䑒cɯᴆ\0\0ᴊrn;挞op;挍ʀlptuwᴘᴝᴢᵉᵕlar;䀤f;쀀𝕕ʀ;emps̋ᴭᴷᴽᵂqĀ;d͒ᴳot;扑inus;戸lus;戔quare;抡blebarwedgåúnƀadhᄮᵝᵧownarrowóᲃarpoonĀlrᵲᵶefôᲴighôᲶŢᵿᶅkaro÷གɯᶊ\0\0ᶎrn;挟op;挌ƀcotᶘᶣᶦĀryᶝᶡ;쀀𝒹;䑕l;槶rok;䄑Ādrᶰᶴot;拱iĀ;fᶺ᠖斿Āah᷀᷃ròЩaòྦangle;榦Āci᷒ᷕy;䑟grarr;柿ऀDacdefglmnopqrstuxḁḉḙḸոḼṉṡṾấắẽỡἪἷὄ὎὚ĀDoḆᴴoôᲉĀcsḎḔute耻é䃩ter;橮ȀaioyḢḧḱḶron;䄛rĀ;cḭḮ扖耻ê䃪lon;払;䑍ot;䄗ĀDrṁṅot;扒;쀀𝔢ƀ;rsṐṑṗ檚ave耻è䃨Ā;dṜṝ檖ot;檘Ȁ;ilsṪṫṲṴ檙nters;揧;愓Ā;dṹṺ檕ot;檗ƀapsẅẉẗcr;䄓tyƀ;svẒẓẕ戅et»ẓpĀ1;ẝẤĳạả;怄;怅怃ĀgsẪẬ;䅋p;怂ĀgpẴẸon;䄙f;쀀𝕖ƀalsỄỎỒrĀ;sỊị拕l;槣us;橱iƀ;lvỚớở䎵on»ớ;䏵ȀcsuvỪỳἋἣĀioữḱrc»Ḯɩỹ\0\0ỻíՈantĀglἂἆtr»ṝess»Ṻƀaeiἒ἖Ἒls;䀽st;扟vĀ;DȵἠD;橸parsl;槥ĀDaἯἳot;打rr;楱ƀcdiἾὁỸr;愯oô͒ĀahὉὋ;䎷耻ð䃰Āmrὓὗl耻ë䃫o;悬ƀcipὡὤὧl;䀡sôծĀeoὬὴctatioîՙnentialåչৡᾒ\0ᾞ\0ᾡᾧ\0\0ῆῌ\0ΐ\0ῦῪ \0 ⁚llingdotseñṄy;䑄male;晀ƀilrᾭᾳ῁lig;耀ﬃɩᾹ\0\0᾽g;耀ﬀig;耀ﬄ;쀀𝔣lig;耀ﬁlig;쀀fjƀaltῙ῜ῡt;晭ig;耀ﬂns;斱of;䆒ǰ΅\0ῳf;쀀𝕗ĀakֿῷĀ;vῼ´拔;櫙artint;樍Āao‌⁕Ācs‑⁒α‚‰‸⁅⁈\0⁐β•‥‧‪‬\0‮耻½䂽;慓耻¼䂼;慕;慙;慛Ƴ‴\0‶;慔;慖ʴ‾⁁\0\0⁃耻¾䂾;慗;慜5;慘ƶ⁌\0⁎;慚;慝8;慞l;恄wn;挢cr;쀀𝒻ࢀEabcdefgijlnorstv₂₉₟₥₰₴⃰⃵⃺⃿℃ℒℸ̗ℾ⅒↞Ā;lٍ₇;檌ƀcmpₐₕ₝ute;䇵maĀ;dₜ᳚䎳;檆reve;䄟Āiy₪₮rc;䄝;䐳ot;䄡Ȁ;lqsؾق₽⃉ƀ;qsؾٌ⃄lanô٥Ȁ;cdl٥⃒⃥⃕c;檩otĀ;o⃜⃝檀Ā;l⃢⃣檂;檄Ā;e⃪⃭쀀⋛︀s;檔r;쀀𝔤Ā;gٳ؛mel;愷cy;䑓Ȁ;Eajٚℌℎℐ;檒;檥;檤ȀEaesℛℝ℩ℴ;扩pĀ;p℣ℤ檊rox»ℤĀ;q℮ℯ檈Ā;q℮ℛim;拧pf;쀀𝕘Āci⅃ⅆr;愊mƀ;el٫ⅎ⅐;檎;檐茀>;cdlqr׮ⅠⅪⅮⅳⅹĀciⅥⅧ;檧r;橺ot;拗Par;榕uest;橼ʀadelsↄⅪ←ٖ↛ǰ↉\0↎proø₞r;楸qĀlqؿ↖lesó₈ií٫Āen↣↭rtneqq;쀀≩︀Å↪ԀAabcefkosy⇄⇇⇱⇵⇺∘∝∯≨≽ròΠȀilmr⇐⇔⇗⇛rsðᒄf»․ilôکĀdr⇠⇤cy;䑊ƀ;cwࣴ⇫⇯ir;楈;憭ar;意irc;䄥ƀalr∁∎∓rtsĀ;u∉∊晥it»∊lip;怦con;抹r;쀀𝔥sĀew∣∩arow;椥arow;椦ʀamopr∺∾≃≞≣rr;懿tht;戻kĀlr≉≓eftarrow;憩ightarrow;憪f;쀀𝕙bar;怕ƀclt≯≴≸r;쀀𝒽asè⇴rok;䄧Ābp⊂⊇ull;恃hen»ᱛૡ⊣\0⊪\0⊸⋅⋎\0⋕⋳\0\0⋸⌢⍧⍢⍿\0⎆⎪⎴cute耻í䃭ƀ;iyݱ⊰⊵rc耻î䃮;䐸Ācx⊼⊿y;䐵cl耻¡䂡ĀfrΟ⋉;쀀𝔦rave耻ì䃬Ȁ;inoܾ⋝⋩⋮Āin⋢⋦nt;樌t;戭fin;槜ta;愩lig;䄳ƀaop⋾⌚⌝ƀcgt⌅⌈⌗r;䄫ƀelpܟ⌏⌓inåގarôܠh;䄱f;抷ed;䆵ʀ;cfotӴ⌬⌱⌽⍁are;愅inĀ;t⌸⌹戞ie;槝doô⌙ʀ;celpݗ⍌⍐⍛⍡al;抺Āgr⍕⍙eróᕣã⍍arhk;樗rod;樼Ȁcgpt⍯⍲⍶⍻y;䑑on;䄯f;쀀𝕚a;䎹uest耻¿䂿Āci⎊⎏r;쀀𝒾nʀ;EdsvӴ⎛⎝⎡ӳ;拹ot;拵Ā;v⎦⎧拴;拳Ā;iݷ⎮lde;䄩ǫ⎸\0⎼cy;䑖l耻ï䃯̀cfmosu⏌⏗⏜⏡⏧⏵Āiy⏑⏕rc;䄵;䐹r;쀀𝔧ath;䈷pf;쀀𝕛ǣ⏬\0⏱r;쀀𝒿rcy;䑘kcy;䑔Ѐacfghjos␋␖␢␧␭␱␵␻ppaĀ;v␓␔䎺;䏰Āey␛␠dil;䄷;䐺r;쀀𝔨reen;䄸cy;䑅cy;䑜pf;쀀𝕜cr;쀀𝓀஀ABEHabcdefghjlmnoprstuv⑰⒁⒆⒍⒑┎┽╚▀♎♞♥♹♽⚚⚲⛘❝❨➋⟀⠁⠒ƀart⑷⑺⑼rò৆òΕail;椛arr;椎Ā;gঔ⒋;檋ar;楢ॣ⒥\0⒪\0⒱\0\0\0\0\0⒵Ⓔ\0ⓆⓈⓍ\0⓹ute;䄺mptyv;榴raîࡌbda;䎻gƀ;dlࢎⓁⓃ;榑åࢎ;檅uo耻«䂫rЀ;bfhlpst࢙ⓞⓦⓩ⓫⓮⓱⓵Ā;f࢝ⓣs;椟s;椝ë≒p;憫l;椹im;楳l;憢ƀ;ae⓿─┄檫il;椙Ā;s┉┊檭;쀀⪭︀ƀabr┕┙┝rr;椌rk;杲Āak┢┬cĀek┨┪;䁻;䁛Āes┱┳;榋lĀdu┹┻;榏;榍Ȁaeuy╆╋╖╘ron;䄾Ādi═╔il;䄼ìࢰâ┩;䐻Ȁcqrs╣╦╭╽a;椶uoĀ;rนᝆĀdu╲╷har;楧shar;楋h;憲ʀ;fgqs▋▌উ◳◿扤tʀahlrt▘▤▷◂◨rrowĀ;t࢙□aé⓶arpoonĀdu▯▴own»њp»०eftarrows;懇ightƀahs◍◖◞rrowĀ;sࣴࢧarpoonó྘quigarro÷⇰hreetimes;拋ƀ;qs▋ও◺lanôবʀ;cdgsব☊☍☝☨c;檨otĀ;o☔☕橿Ā;r☚☛檁;檃Ā;e☢☥쀀⋚︀s;檓ʀadegs☳☹☽♉♋pproøⓆot;拖qĀgq♃♅ôউgtò⒌ôছiíলƀilr♕࣡♚sht;楼;쀀𝔩Ā;Eজ♣;檑š♩♶rĀdu▲♮Ā;l॥♳;楪lk;斄cy;䑙ʀ;achtੈ⚈⚋⚑⚖rò◁orneòᴈard;楫ri;旺Āio⚟⚤dot;䅀ustĀ;a⚬⚭掰che»⚭ȀEaes⚻⚽⛉⛔;扨pĀ;p⛃⛄檉rox»⛄Ā;q⛎⛏檇Ā;q⛎⚻im;拦Ѐabnoptwz⛩⛴⛷✚✯❁❇❐Ānr⛮⛱g;柬r;懽rëࣁgƀlmr⛿✍✔eftĀar০✇ightá৲apsto;柼ightá৽parrowĀlr✥✩efô⓭ight;憬ƀafl✶✹✽r;榅;쀀𝕝us;樭imes;樴š❋❏st;戗áፎƀ;ef❗❘᠀旊nge»❘arĀ;l❤❥䀨t;榓ʀachmt❳❶❼➅➇ròࢨorneòᶌarĀ;d྘➃;業;怎ri;抿̀achiqt➘➝ੀ➢➮➻quo;怹r;쀀𝓁mƀ;egল➪➬;檍;檏Ābu┪➳oĀ;rฟ➹;怚rok;䅂萀<;cdhilqrࠫ⟒☹⟜⟠⟥⟪⟰Āci⟗⟙;檦r;橹reå◲mes;拉arr;楶uest;橻ĀPi⟵⟹ar;榖ƀ;ef⠀भ᠛旃rĀdu⠇⠍shar;楊har;楦Āen⠗⠡rtneqq;쀀≨︀Å⠞܀Dacdefhilnopsu⡀⡅⢂⢎⢓⢠⢥⢨⣚⣢⣤ઃ⣳⤂Dot;戺Ȁclpr⡎⡒⡣⡽r耻¯䂯Āet⡗⡙;時Ā;e⡞⡟朠se»⡟Ā;sျ⡨toȀ;dluျ⡳⡷⡻owîҌefôएðᏑker;斮Āoy⢇⢌mma;権;䐼ash;怔asuredangle»ᘦr;쀀𝔪o;愧ƀcdn⢯⢴⣉ro耻µ䂵Ȁ;acdᑤ⢽⣀⣄sôᚧir;櫰ot肻·Ƶusƀ;bd⣒ᤃ⣓戒Ā;uᴼ⣘;横ţ⣞⣡p;櫛ò−ðઁĀdp⣩⣮els;抧f;쀀𝕞Āct⣸⣽r;쀀𝓂pos»ᖝƀ;lm⤉⤊⤍䎼timap;抸ఀGLRVabcdefghijlmoprstuvw⥂⥓⥾⦉⦘⧚⧩⨕⨚⩘⩝⪃⪕⪤⪨⬄⬇⭄⭿⮮ⰴⱧⱼ⳩Āgt⥇⥋;쀀⋙̸Ā;v⥐௏쀀≫⃒ƀelt⥚⥲⥶ftĀar⥡⥧rrow;懍ightarrow;懎;쀀⋘̸Ā;v⥻ే쀀≪⃒ightarrow;懏ĀDd⦎⦓ash;抯ash;抮ʀbcnpt⦣⦧⦬⦱⧌la»˞ute;䅄g;쀀∠⃒ʀ;Eiop඄⦼⧀⧅⧈;쀀⩰̸d;쀀≋̸s;䅉roø඄urĀ;a⧓⧔普lĀ;s⧓ସǳ⧟\0⧣p肻\xA0ଷmpĀ;e௹ఀʀaeouy⧴⧾⨃⨐⨓ǰ⧹\0⧻;橃on;䅈dil;䅆ngĀ;dൾ⨊ot;쀀⩭̸p;橂;䐽ash;怓΀;Aadqsxஒ⨩⨭⨻⩁⩅⩐rr;懗rĀhr⨳⨶k;椤Ā;oᏲᏰot;쀀≐̸uiöୣĀei⩊⩎ar;椨í஘istĀ;s஠டr;쀀𝔫ȀEest௅⩦⩹⩼ƀ;qs஼⩭௡ƀ;qs஼௅⩴lanô௢ií௪Ā;rஶ⪁»ஷƀAap⪊⪍⪑rò⥱rr;憮ar;櫲ƀ;svྍ⪜ྌĀ;d⪡⪢拼;拺cy;䑚΀AEadest⪷⪺⪾⫂⫅⫶⫹rò⥦;쀀≦̸rr;憚r;急Ȁ;fqs఻⫎⫣⫯tĀar⫔⫙rro÷⫁ightarro÷⪐ƀ;qs఻⪺⫪lanôౕĀ;sౕ⫴»శiíౝĀ;rవ⫾iĀ;eచథiäඐĀpt⬌⬑f;쀀𝕟膀¬;in⬙⬚⬶䂬nȀ;Edvஉ⬤⬨⬮;쀀⋹̸ot;쀀⋵̸ǡஉ⬳⬵;拷;拶iĀ;vಸ⬼ǡಸ⭁⭃;拾;拽ƀaor⭋⭣⭩rȀ;ast୻⭕⭚⭟lleì୻l;쀀⫽⃥;쀀∂̸lint;樔ƀ;ceಒ⭰⭳uåಥĀ;cಘ⭸Ā;eಒ⭽ñಘȀAait⮈⮋⮝⮧rò⦈rrƀ;cw⮔⮕⮙憛;쀀⤳̸;쀀↝̸ghtarrow»⮕riĀ;eೋೖ΀chimpqu⮽⯍⯙⬄୸⯤⯯Ȁ;cerല⯆ഷ⯉uå൅;쀀𝓃ortɭ⬅\0\0⯖ará⭖mĀ;e൮⯟Ā;q൴൳suĀbp⯫⯭å೸åഋƀbcp⯶ⰑⰙȀ;Ees⯿ⰀഢⰄ抄;쀀⫅̸etĀ;eഛⰋqĀ;qണⰀcĀ;eലⰗñസȀ;EesⰢⰣൟⰧ抅;쀀⫆̸etĀ;e൘ⰮqĀ;qൠⰣȀgilrⰽⰿⱅⱇìௗlde耻ñ䃱çృiangleĀlrⱒⱜeftĀ;eచⱚñదightĀ;eೋⱥñ೗Ā;mⱬⱭ䎽ƀ;esⱴⱵⱹ䀣ro;愖p;怇ҀDHadgilrsⲏⲔⲙⲞⲣⲰⲶⳓⳣash;抭arr;椄p;쀀≍⃒ash;抬ĀetⲨⲬ;쀀≥⃒;쀀>⃒nfin;槞ƀAetⲽⳁⳅrr;椂;쀀≤⃒Ā;rⳊⳍ쀀<⃒ie;쀀⊴⃒ĀAtⳘⳜrr;椃rie;쀀⊵⃒im;쀀∼⃒ƀAan⳰⳴ⴂrr;懖rĀhr⳺⳽k;椣Ā;oᏧᏥear;椧ቓ᪕\0\0\0\0\0\0\0\0\0\0\0\0\0ⴭ\0ⴸⵈⵠⵥ⵲ⶄᬇ\0\0ⶍⶫ\0ⷈⷎ\0ⷜ⸙⸫⸾⹃Ācsⴱ᪗ute耻ó䃳ĀiyⴼⵅrĀ;c᪞ⵂ耻ô䃴;䐾ʀabios᪠ⵒⵗǈⵚlac;䅑v;樸old;榼lig;䅓Ācr⵩⵭ir;榿;쀀𝔬ͯ⵹\0\0⵼\0ⶂn;䋛ave耻ò䃲;槁Ābmⶈ෴ar;榵Ȁacitⶕ⶘ⶥⶨrò᪀Āir⶝ⶠr;榾oss;榻nå๒;槀ƀaeiⶱⶵⶹcr;䅍ga;䏉ƀcdnⷀⷅǍron;䎿;榶pf;쀀𝕠ƀaelⷔ⷗ǒr;榷rp;榹΀;adiosvⷪⷫⷮ⸈⸍⸐⸖戨rò᪆Ȁ;efmⷷⷸ⸂⸅橝rĀ;oⷾⷿ愴f»ⷿ耻ª䂪耻º䂺gof;抶r;橖lope;橗;橛ƀclo⸟⸡⸧ò⸁ash耻ø䃸l;折iŬⸯ⸴de耻õ䃵esĀ;aǛ⸺s;樶ml耻ö䃶bar;挽ૡ⹞\0⹽\0⺀⺝\0⺢⺹\0\0⻋ຜ\0⼓\0\0⼫⾼\0⿈rȀ;astЃ⹧⹲຅脀¶;l⹭⹮䂶leìЃɩ⹸\0\0⹻m;櫳;櫽y;䐿rʀcimpt⺋⺏⺓ᡥ⺗nt;䀥od;䀮il;怰enk;怱r;쀀𝔭ƀimo⺨⺰⺴Ā;v⺭⺮䏆;䏕maô੶ne;明ƀ;tv⺿⻀⻈䏀chfork»´;䏖Āau⻏⻟nĀck⻕⻝kĀ;h⇴⻛;愎ö⇴sҀ;abcdemst⻳⻴ᤈ⻹⻽⼄⼆⼊⼎䀫cir;樣ir;樢Āouᵀ⼂;樥;橲n肻±ຝim;樦wo;樧ƀipu⼙⼠⼥ntint;樕f;쀀𝕡nd耻£䂣Ԁ;Eaceinosu່⼿⽁⽄⽇⾁⾉⾒⽾⾶;檳p;檷uå໙Ā;c໎⽌̀;acens່⽙⽟⽦⽨⽾pproø⽃urlyeñ໙ñ໎ƀaes⽯⽶⽺pprox;檹qq;檵im;拨iíໟmeĀ;s⾈ຮ怲ƀEas⽸⾐⽺ð⽵ƀdfp໬⾙⾯ƀals⾠⾥⾪lar;挮ine;挒urf;挓Ā;t໻⾴ï໻rel;抰Āci⿀⿅r;쀀𝓅;䏈ncsp;怈̀fiopsu⿚⋢⿟⿥⿫⿱r;쀀𝔮pf;쀀𝕢rime;恗cr;쀀𝓆ƀaeo⿸〉〓tĀei⿾々rnionóڰnt;樖stĀ;e【】䀿ñἙô༔઀ABHabcdefhilmnoprstux぀けさすムㄎㄫㅇㅢㅲㆎ㈆㈕㈤㈩㉘㉮㉲㊐㊰㊷ƀartぇおがròႳòϝail;検aròᱥar;楤΀cdenqrtとふへみわゔヌĀeuねぱ;쀀∽̱te;䅕iãᅮmptyv;榳gȀ;del࿑らるろ;榒;榥å࿑uo耻»䂻rր;abcfhlpstw࿜ガクシスゼゾダッデナp;極Ā;f࿠ゴs;椠;椳s;椞ë≝ð✮l;楅im;楴l;憣;憝Āaiパフil;椚oĀ;nホボ戶aló༞ƀabrョリヮrò៥rk;杳ĀakンヽcĀekヹ・;䁽;䁝Āes㄂㄄;榌lĀduㄊㄌ;榎;榐Ȁaeuyㄗㄜㄧㄩron;䅙Ādiㄡㄥil;䅗ì࿲âヺ;䑀Ȁclqsㄴㄷㄽㅄa;椷dhar;楩uoĀ;rȎȍh;憳ƀacgㅎㅟངlȀ;ipsླྀㅘㅛႜnåႻarôྩt;断ƀilrㅩဣㅮsht;楽;쀀𝔯ĀaoㅷㆆrĀduㅽㅿ»ѻĀ;l႑ㆄ;楬Ā;vㆋㆌ䏁;䏱ƀgns㆕ㇹㇼht̀ahlrstㆤㆰ㇂㇘㇤㇮rrowĀ;t࿜ㆭaéトarpoonĀduㆻㆿowîㅾp»႒eftĀah㇊㇐rrowó࿪arpoonóՑightarrows;應quigarro÷ニhreetimes;拌g;䋚ingdotseñἲƀahm㈍㈐㈓rò࿪aòՑ;怏oustĀ;a㈞㈟掱che»㈟mid;櫮Ȁabpt㈲㈽㉀㉒Ānr㈷㈺g;柭r;懾rëဃƀafl㉇㉊㉎r;榆;쀀𝕣us;樮imes;樵Āap㉝㉧rĀ;g㉣㉤䀩t;榔olint;樒arò㇣Ȁachq㉻㊀Ⴜ㊅quo;怺r;쀀𝓇Ābu・㊊oĀ;rȔȓƀhir㊗㊛㊠reåㇸmes;拊iȀ;efl㊪ၙᠡ㊫方tri;槎luhar;楨;愞ൡ㋕㋛㋟㌬㌸㍱\0㍺㎤\0\0㏬㏰\0㐨㑈㑚㒭㒱㓊㓱\0㘖\0\0㘳cute;䅛quï➺Ԁ;Eaceinpsyᇭ㋳㋵㋿㌂㌋㌏㌟㌦㌩;檴ǰ㋺\0㋼;檸on;䅡uåᇾĀ;dᇳ㌇il;䅟rc;䅝ƀEas㌖㌘㌛;檶p;檺im;择olint;樓iíሄ;䑁otƀ;be㌴ᵇ㌵担;橦΀Aacmstx㍆㍊㍗㍛㍞㍣㍭rr;懘rĀhr㍐㍒ë∨Ā;oਸ਼਴t耻§䂧i;䀻war;椩mĀin㍩ðnuóñt;朶rĀ;o㍶⁕쀀𝔰Ȁacoy㎂㎆㎑㎠rp;景Āhy㎋㎏cy;䑉;䑈rtɭ㎙\0\0㎜iäᑤaraì⹯耻­䂭Āgm㎨㎴maƀ;fv㎱㎲㎲䏃;䏂Ѐ;deglnprካ㏅㏉㏎㏖㏞㏡㏦ot;橪Ā;q኱ኰĀ;E㏓㏔檞;檠Ā;E㏛㏜檝;檟e;扆lus;樤arr;楲aròᄽȀaeit㏸㐈㐏㐗Āls㏽㐄lsetmé㍪hp;樳parsl;槤Ādlᑣ㐔e;挣Ā;e㐜㐝檪Ā;s㐢㐣檬;쀀⪬︀ƀflp㐮㐳㑂tcy;䑌Ā;b㐸㐹䀯Ā;a㐾㐿槄r;挿f;쀀𝕤aĀdr㑍ЂesĀ;u㑔㑕晠it»㑕ƀcsu㑠㑹㒟Āau㑥㑯pĀ;sᆈ㑫;쀀⊓︀pĀ;sᆴ㑵;쀀⊔︀uĀbp㑿㒏ƀ;esᆗᆜ㒆etĀ;eᆗ㒍ñᆝƀ;esᆨᆭ㒖etĀ;eᆨ㒝ñᆮƀ;afᅻ㒦ְrť㒫ֱ»ᅼaròᅈȀcemt㒹㒾㓂㓅r;쀀𝓈tmîñiì㐕aræᆾĀar㓎㓕rĀ;f㓔ឿ昆Āan㓚㓭ightĀep㓣㓪psiloîỠhé⺯s»⡒ʀbcmnp㓻㕞ሉ㖋㖎Ҁ;Edemnprs㔎㔏㔑㔕㔞㔣㔬㔱㔶抂;櫅ot;檽Ā;dᇚ㔚ot;櫃ult;櫁ĀEe㔨㔪;櫋;把lus;檿arr;楹ƀeiu㔽㕒㕕tƀ;en㔎㕅㕋qĀ;qᇚ㔏eqĀ;q㔫㔨m;櫇Ābp㕚㕜;櫕;櫓c̀;acensᇭ㕬㕲㕹㕻㌦pproø㋺urlyeñᇾñᇳƀaes㖂㖈㌛pproø㌚qñ㌗g;晪ڀ123;Edehlmnps㖩㖬㖯ሜ㖲㖴㗀㗉㗕㗚㗟㗨㗭耻¹䂹耻²䂲耻³䂳;櫆Āos㖹㖼t;檾ub;櫘Ā;dሢ㗅ot;櫄sĀou㗏㗒l;柉b;櫗arr;楻ult;櫂ĀEe㗤㗦;櫌;抋lus;櫀ƀeiu㗴㘉㘌tƀ;enሜ㗼㘂qĀ;qሢ㖲eqĀ;q㗧㗤m;櫈Ābp㘑㘓;櫔;櫖ƀAan㘜㘠㘭rr;懙rĀhr㘦㘨ë∮Ā;oਫ਩war;椪lig耻ß䃟௡㙑㙝㙠ዎ㙳㙹\0㙾㛂\0\0\0\0\0㛛㜃\0㜉㝬\0\0\0㞇ɲ㙖\0\0㙛get;挖;䏄rë๟ƀaey㙦㙫㙰ron;䅥dil;䅣;䑂lrec;挕r;쀀𝔱Ȁeiko㚆㚝㚵㚼ǲ㚋\0㚑eĀ4fኄኁaƀ;sv㚘㚙㚛䎸ym;䏑Ācn㚢㚲kĀas㚨㚮pproø዁im»ኬsðኞĀas㚺㚮ð዁rn耻þ䃾Ǭ̟㛆⋧es膀×;bd㛏㛐㛘䃗Ā;aᤏ㛕r;樱;樰ƀeps㛡㛣㜀á⩍Ȁ;bcf҆㛬㛰㛴ot;挶ir;櫱Ā;o㛹㛼쀀𝕥rk;櫚á㍢rime;怴ƀaip㜏㜒㝤dåቈ΀adempst㜡㝍㝀㝑㝗㝜㝟ngleʀ;dlqr㜰㜱㜶㝀㝂斵own»ᶻeftĀ;e⠀㜾ñम;扜ightĀ;e㊪㝋ñၚot;旬inus;樺lus;樹b;槍ime;樻ezium;揢ƀcht㝲㝽㞁Āry㝷㝻;쀀𝓉;䑆cy;䑛rok;䅧Āio㞋㞎xô᝷headĀlr㞗㞠eftarro÷ࡏightarrow»ཝऀAHabcdfghlmoprstuw㟐㟓㟗㟤㟰㟼㠎㠜㠣㠴㡑㡝㡫㢩㣌㣒㣪㣶ròϭar;楣Ācr㟜㟢ute耻ú䃺òᅐrǣ㟪\0㟭y;䑞ve;䅭Āiy㟵㟺rc耻û䃻;䑃ƀabh㠃㠆㠋ròᎭlac;䅱aòᏃĀir㠓㠘sht;楾;쀀𝔲rave耻ù䃹š㠧㠱rĀlr㠬㠮»ॗ»ႃlk;斀Āct㠹㡍ɯ㠿\0\0㡊rnĀ;e㡅㡆挜r»㡆op;挏ri;旸Āal㡖㡚cr;䅫肻¨͉Āgp㡢㡦on;䅳f;쀀𝕦̀adhlsuᅋ㡸㡽፲㢑㢠ownáᎳarpoonĀlr㢈㢌efô㠭ighô㠯iƀ;hl㢙㢚㢜䏅»ᏺon»㢚parrows;懈ƀcit㢰㣄㣈ɯ㢶\0\0㣁rnĀ;e㢼㢽挝r»㢽op;挎ng;䅯ri;旹cr;쀀𝓊ƀdir㣙㣝㣢ot;拰lde;䅩iĀ;f㜰㣨»᠓Āam㣯㣲rò㢨l耻ü䃼angle;榧ހABDacdeflnoprsz㤜㤟㤩㤭㦵㦸㦽㧟㧤㧨㧳㧹㧽㨁㨠ròϷarĀ;v㤦㤧櫨;櫩asèϡĀnr㤲㤷grt;榜΀eknprst㓣㥆㥋㥒㥝㥤㦖appá␕othinçẖƀhir㓫⻈㥙opô⾵Ā;hᎷ㥢ïㆍĀiu㥩㥭gmá㎳Ābp㥲㦄setneqĀ;q㥽㦀쀀⊊︀;쀀⫋︀setneqĀ;q㦏㦒쀀⊋︀;쀀⫌︀Āhr㦛㦟etá㚜iangleĀlr㦪㦯eft»थight»ၑy;䐲ash»ံƀelr㧄㧒㧗ƀ;beⷪ㧋㧏ar;抻q;扚lip;拮Ābt㧜ᑨaòᑩr;쀀𝔳tré㦮suĀbp㧯㧱»ജ»൙pf;쀀𝕧roð໻tré㦴Ācu㨆㨋r;쀀𝓋Ābp㨐㨘nĀEe㦀㨖»㥾nĀEe㦒㨞»㦐igzag;榚΀cefoprs㨶㨻㩖㩛㩔㩡㩪irc;䅵Ādi㩀㩑Ābg㩅㩉ar;機eĀ;qᗺ㩏;扙erp;愘r;쀀𝔴pf;쀀𝕨Ā;eᑹ㩦atèᑹcr;쀀𝓌ૣណ㪇\0㪋\0㪐㪛\0\0㪝㪨㪫㪯\0\0㫃㫎\0㫘ៜ៟tré៑r;쀀𝔵ĀAa㪔㪗ròσrò৶;䎾ĀAa㪡㪤ròθrò৫að✓is;拻ƀdptឤ㪵㪾Āfl㪺ឩ;쀀𝕩imåឲĀAa㫇㫊ròώròਁĀcq㫒ីr;쀀𝓍Āpt៖㫜ré។Ѐacefiosu㫰㫽㬈㬌㬑㬕㬛㬡cĀuy㫶㫻te耻ý䃽;䑏Āiy㬂㬆rc;䅷;䑋n耻¥䂥r;쀀𝔶cy;䑗pf;쀀𝕪cr;쀀𝓎Ācm㬦㬩y;䑎l耻ÿ䃿Ԁacdefhiosw㭂㭈㭔㭘㭤㭩㭭㭴㭺㮀cute;䅺Āay㭍㭒ron;䅾;䐷ot;䅼Āet㭝㭡træᕟa;䎶r;쀀𝔷cy;䐶grarr;懝pf;쀀𝕫cr;쀀𝓏Ājn㮅㮇;怍j;怌".split("").map((e) => e.charCodeAt(0))), v = /* @__PURE__ */ new Map([
	[0, 65533],
	[128, 8364],
	[130, 8218],
	[131, 402],
	[132, 8222],
	[133, 8230],
	[134, 8224],
	[135, 8225],
	[136, 710],
	[137, 8240],
	[138, 352],
	[139, 8249],
	[140, 338],
	[142, 381],
	[145, 8216],
	[146, 8217],
	[147, 8220],
	[148, 8221],
	[149, 8226],
	[150, 8211],
	[151, 8212],
	[152, 732],
	[153, 8482],
	[154, 353],
	[155, 8250],
	[156, 339],
	[158, 382],
	[159, 376]
]);
String.fromCodePoint;
function y(e) {
	return e >= 55296 && e <= 57343 || e > 1114111 ? 65533 : v.get(e) ?? e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/decode.js
var b;
(function(e) {
	e[e.NUM = 35] = "NUM", e[e.SEMI = 59] = "SEMI", e[e.EQUALS = 61] = "EQUALS", e[e.ZERO = 48] = "ZERO", e[e.NINE = 57] = "NINE", e[e.LOWER_A = 97] = "LOWER_A", e[e.LOWER_F = 102] = "LOWER_F", e[e.LOWER_X = 120] = "LOWER_X", e[e.LOWER_Z = 122] = "LOWER_Z", e[e.UPPER_A = 65] = "UPPER_A", e[e.UPPER_F = 70] = "UPPER_F", e[e.UPPER_Z = 90] = "UPPER_Z";
})(b ||= {});
var ee = 32, x;
(function(e) {
	e[e.VALUE_LENGTH = 49152] = "VALUE_LENGTH", e[e.BRANCH_LENGTH = 16256] = "BRANCH_LENGTH", e[e.JUMP_TABLE = 127] = "JUMP_TABLE";
})(x ||= {});
function S(e) {
	return e >= b.ZERO && e <= b.NINE;
}
function te(e) {
	return e >= b.UPPER_A && e <= b.UPPER_F || e >= b.LOWER_A && e <= b.LOWER_F;
}
function ne(e) {
	return e >= b.UPPER_A && e <= b.UPPER_Z || e >= b.LOWER_A && e <= b.LOWER_Z || S(e);
}
function re(e) {
	return e === b.EQUALS || ne(e);
}
var C;
(function(e) {
	e[e.EntityStart = 0] = "EntityStart", e[e.NumericStart = 1] = "NumericStart", e[e.NumericDecimal = 2] = "NumericDecimal", e[e.NumericHex = 3] = "NumericHex", e[e.NamedEntity = 4] = "NamedEntity";
})(C ||= {});
var w;
(function(e) {
	e[e.Legacy = 0] = "Legacy", e[e.Strict = 1] = "Strict", e[e.Attribute = 2] = "Attribute";
})(w ||= {});
var ie = class {
	constructor(e, t, n) {
		this.decodeTree = e, this.emitCodePoint = t, this.errors = n, this.state = C.EntityStart, this.consumed = 1, this.result = 0, this.treeIndex = 0, this.excess = 1, this.decodeMode = w.Strict;
	}
	startEntity(e) {
		this.decodeMode = e, this.state = C.EntityStart, this.result = 0, this.treeIndex = 0, this.excess = 1, this.consumed = 1;
	}
	write(e, t) {
		switch (this.state) {
			case C.EntityStart: return e.charCodeAt(t) === b.NUM ? (this.state = C.NumericStart, this.consumed += 1, this.stateNumericStart(e, t + 1)) : (this.state = C.NamedEntity, this.stateNamedEntity(e, t));
			case C.NumericStart: return this.stateNumericStart(e, t);
			case C.NumericDecimal: return this.stateNumericDecimal(e, t);
			case C.NumericHex: return this.stateNumericHex(e, t);
			case C.NamedEntity: return this.stateNamedEntity(e, t);
		}
	}
	stateNumericStart(e, t) {
		return t >= e.length ? -1 : (e.charCodeAt(t) | ee) === b.LOWER_X ? (this.state = C.NumericHex, this.consumed += 1, this.stateNumericHex(e, t + 1)) : (this.state = C.NumericDecimal, this.stateNumericDecimal(e, t));
	}
	addToNumericResult(e, t, n, r) {
		if (t !== n) {
			let i = n - t;
			this.result = this.result * r ** +i + Number.parseInt(e.substr(t, i), r), this.consumed += i;
		}
	}
	stateNumericHex(e, t) {
		let n = t;
		for (; t < e.length;) {
			let r = e.charCodeAt(t);
			if (S(r) || te(r)) t += 1;
			else return this.addToNumericResult(e, n, t, 16), this.emitNumericEntity(r, 3);
		}
		return this.addToNumericResult(e, n, t, 16), -1;
	}
	stateNumericDecimal(e, t) {
		let n = t;
		for (; t < e.length;) {
			let r = e.charCodeAt(t);
			if (S(r)) t += 1;
			else return this.addToNumericResult(e, n, t, 10), this.emitNumericEntity(r, 2);
		}
		return this.addToNumericResult(e, n, t, 10), -1;
	}
	emitNumericEntity(e, t) {
		var n;
		if (this.consumed <= t) return (n = this.errors) == null || n.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
		if (e === b.SEMI) this.consumed += 1;
		else if (this.decodeMode === w.Strict) return 0;
		return this.emitCodePoint(y(this.result), this.consumed), this.errors && (e !== b.SEMI && this.errors.missingSemicolonAfterCharacterReference(), this.errors.validateNumericCharacterReference(this.result)), this.consumed;
	}
	stateNamedEntity(e, t) {
		let { decodeTree: n } = this, r = n[this.treeIndex], i = (r & x.VALUE_LENGTH) >> 14;
		for (; t < e.length; t++, this.excess++) {
			let a = e.charCodeAt(t);
			if (this.treeIndex = ae(n, r, this.treeIndex + Math.max(1, i), a), this.treeIndex < 0) return this.result === 0 || this.decodeMode === w.Attribute && (i === 0 || re(a)) ? 0 : this.emitNotTerminatedNamedEntity();
			if (r = n[this.treeIndex], i = (r & x.VALUE_LENGTH) >> 14, i !== 0) {
				if (a === b.SEMI) return this.emitNamedEntityData(this.treeIndex, i, this.consumed + this.excess);
				this.decodeMode !== w.Strict && (this.result = this.treeIndex, this.consumed += this.excess, this.excess = 0);
			}
		}
		return -1;
	}
	emitNotTerminatedNamedEntity() {
		var e;
		let { result: t, decodeTree: n } = this, r = (n[t] & x.VALUE_LENGTH) >> 14;
		return this.emitNamedEntityData(t, r, this.consumed), (e = this.errors) == null || e.missingSemicolonAfterCharacterReference(), this.consumed;
	}
	emitNamedEntityData(e, t, n) {
		let { decodeTree: r } = this;
		return this.emitCodePoint(t === 1 ? r[e] & ~x.VALUE_LENGTH : r[e + 1], n), t === 3 && this.emitCodePoint(r[e + 2], n), n;
	}
	end() {
		var e;
		switch (this.state) {
			case C.NamedEntity: return this.result !== 0 && (this.decodeMode !== w.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
			case C.NumericDecimal: return this.emitNumericEntity(0, 2);
			case C.NumericHex: return this.emitNumericEntity(0, 3);
			case C.NumericStart: return (e = this.errors) == null || e.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
			case C.EntityStart: return 0;
		}
	}
};
function ae(e, t, n, r) {
	let i = (t & x.BRANCH_LENGTH) >> 7, a = t & x.JUMP_TABLE;
	if (i === 0) return a !== 0 && r === a ? n : -1;
	if (a) {
		let t = r - a;
		return t < 0 || t >= i ? -1 : e[n + t] - 1;
	}
	let o = n, s = o + i - 1;
	for (; o <= s;) {
		let t = o + s >>> 1, n = e[t];
		if (n < r) o = t + 1;
		else if (n > r) s = t - 1;
		else return e[t + i];
	}
	return -1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/common/html.js
var T;
(function(e) {
	e.HTML = "http://www.w3.org/1999/xhtml", e.MATHML = "http://www.w3.org/1998/Math/MathML", e.SVG = "http://www.w3.org/2000/svg", e.XLINK = "http://www.w3.org/1999/xlink", e.XML = "http://www.w3.org/XML/1998/namespace", e.XMLNS = "http://www.w3.org/2000/xmlns/";
})(T ||= {});
var E;
(function(e) {
	e.TYPE = "type", e.ACTION = "action", e.ENCODING = "encoding", e.PROMPT = "prompt", e.NAME = "name", e.COLOR = "color", e.FACE = "face", e.SIZE = "size";
})(E ||= {});
var D;
(function(e) {
	e.NO_QUIRKS = "no-quirks", e.QUIRKS = "quirks", e.LIMITED_QUIRKS = "limited-quirks";
})(D ||= {});
var O;
(function(e) {
	e.A = "a", e.ADDRESS = "address", e.ANNOTATION_XML = "annotation-xml", e.APPLET = "applet", e.AREA = "area", e.ARTICLE = "article", e.ASIDE = "aside", e.B = "b", e.BASE = "base", e.BASEFONT = "basefont", e.BGSOUND = "bgsound", e.BIG = "big", e.BLOCKQUOTE = "blockquote", e.BODY = "body", e.BR = "br", e.BUTTON = "button", e.CAPTION = "caption", e.CENTER = "center", e.CODE = "code", e.COL = "col", e.COLGROUP = "colgroup", e.DD = "dd", e.DESC = "desc", e.DETAILS = "details", e.DIALOG = "dialog", e.DIR = "dir", e.DIV = "div", e.DL = "dl", e.DT = "dt", e.EM = "em", e.EMBED = "embed", e.FIELDSET = "fieldset", e.FIGCAPTION = "figcaption", e.FIGURE = "figure", e.FONT = "font", e.FOOTER = "footer", e.FOREIGN_OBJECT = "foreignObject", e.FORM = "form", e.FRAME = "frame", e.FRAMESET = "frameset", e.H1 = "h1", e.H2 = "h2", e.H3 = "h3", e.H4 = "h4", e.H5 = "h5", e.H6 = "h6", e.HEAD = "head", e.HEADER = "header", e.HGROUP = "hgroup", e.HR = "hr", e.HTML = "html", e.I = "i", e.IMG = "img", e.IMAGE = "image", e.INPUT = "input", e.IFRAME = "iframe", e.KEYGEN = "keygen", e.LABEL = "label", e.LI = "li", e.LINK = "link", e.LISTING = "listing", e.MAIN = "main", e.MALIGNMARK = "malignmark", e.MARQUEE = "marquee", e.MATH = "math", e.MENU = "menu", e.META = "meta", e.MGLYPH = "mglyph", e.MI = "mi", e.MO = "mo", e.MN = "mn", e.MS = "ms", e.MTEXT = "mtext", e.NAV = "nav", e.NOBR = "nobr", e.NOFRAMES = "noframes", e.NOEMBED = "noembed", e.NOSCRIPT = "noscript", e.OBJECT = "object", e.OL = "ol", e.OPTGROUP = "optgroup", e.OPTION = "option", e.P = "p", e.PARAM = "param", e.PLAINTEXT = "plaintext", e.PRE = "pre", e.RB = "rb", e.RP = "rp", e.RT = "rt", e.RTC = "rtc", e.RUBY = "ruby", e.S = "s", e.SCRIPT = "script", e.SEARCH = "search", e.SECTION = "section", e.SELECT = "select", e.SOURCE = "source", e.SMALL = "small", e.SPAN = "span", e.STRIKE = "strike", e.STRONG = "strong", e.STYLE = "style", e.SUB = "sub", e.SUMMARY = "summary", e.SUP = "sup", e.TABLE = "table", e.TBODY = "tbody", e.TEMPLATE = "template", e.TEXTAREA = "textarea", e.TFOOT = "tfoot", e.TD = "td", e.TH = "th", e.THEAD = "thead", e.TITLE = "title", e.TR = "tr", e.TRACK = "track", e.TT = "tt", e.U = "u", e.UL = "ul", e.SVG = "svg", e.VAR = "var", e.WBR = "wbr", e.XMP = "xmp";
})(O ||= {});
var k;
(function(e) {
	e[e.UNKNOWN = 0] = "UNKNOWN", e[e.A = 1] = "A", e[e.ADDRESS = 2] = "ADDRESS", e[e.ANNOTATION_XML = 3] = "ANNOTATION_XML", e[e.APPLET = 4] = "APPLET", e[e.AREA = 5] = "AREA", e[e.ARTICLE = 6] = "ARTICLE", e[e.ASIDE = 7] = "ASIDE", e[e.B = 8] = "B", e[e.BASE = 9] = "BASE", e[e.BASEFONT = 10] = "BASEFONT", e[e.BGSOUND = 11] = "BGSOUND", e[e.BIG = 12] = "BIG", e[e.BLOCKQUOTE = 13] = "BLOCKQUOTE", e[e.BODY = 14] = "BODY", e[e.BR = 15] = "BR", e[e.BUTTON = 16] = "BUTTON", e[e.CAPTION = 17] = "CAPTION", e[e.CENTER = 18] = "CENTER", e[e.CODE = 19] = "CODE", e[e.COL = 20] = "COL", e[e.COLGROUP = 21] = "COLGROUP", e[e.DD = 22] = "DD", e[e.DESC = 23] = "DESC", e[e.DETAILS = 24] = "DETAILS", e[e.DIALOG = 25] = "DIALOG", e[e.DIR = 26] = "DIR", e[e.DIV = 27] = "DIV", e[e.DL = 28] = "DL", e[e.DT = 29] = "DT", e[e.EM = 30] = "EM", e[e.EMBED = 31] = "EMBED", e[e.FIELDSET = 32] = "FIELDSET", e[e.FIGCAPTION = 33] = "FIGCAPTION", e[e.FIGURE = 34] = "FIGURE", e[e.FONT = 35] = "FONT", e[e.FOOTER = 36] = "FOOTER", e[e.FOREIGN_OBJECT = 37] = "FOREIGN_OBJECT", e[e.FORM = 38] = "FORM", e[e.FRAME = 39] = "FRAME", e[e.FRAMESET = 40] = "FRAMESET", e[e.H1 = 41] = "H1", e[e.H2 = 42] = "H2", e[e.H3 = 43] = "H3", e[e.H4 = 44] = "H4", e[e.H5 = 45] = "H5", e[e.H6 = 46] = "H6", e[e.HEAD = 47] = "HEAD", e[e.HEADER = 48] = "HEADER", e[e.HGROUP = 49] = "HGROUP", e[e.HR = 50] = "HR", e[e.HTML = 51] = "HTML", e[e.I = 52] = "I", e[e.IMG = 53] = "IMG", e[e.IMAGE = 54] = "IMAGE", e[e.INPUT = 55] = "INPUT", e[e.IFRAME = 56] = "IFRAME", e[e.KEYGEN = 57] = "KEYGEN", e[e.LABEL = 58] = "LABEL", e[e.LI = 59] = "LI", e[e.LINK = 60] = "LINK", e[e.LISTING = 61] = "LISTING", e[e.MAIN = 62] = "MAIN", e[e.MALIGNMARK = 63] = "MALIGNMARK", e[e.MARQUEE = 64] = "MARQUEE", e[e.MATH = 65] = "MATH", e[e.MENU = 66] = "MENU", e[e.META = 67] = "META", e[e.MGLYPH = 68] = "MGLYPH", e[e.MI = 69] = "MI", e[e.MO = 70] = "MO", e[e.MN = 71] = "MN", e[e.MS = 72] = "MS", e[e.MTEXT = 73] = "MTEXT", e[e.NAV = 74] = "NAV", e[e.NOBR = 75] = "NOBR", e[e.NOFRAMES = 76] = "NOFRAMES", e[e.NOEMBED = 77] = "NOEMBED", e[e.NOSCRIPT = 78] = "NOSCRIPT", e[e.OBJECT = 79] = "OBJECT", e[e.OL = 80] = "OL", e[e.OPTGROUP = 81] = "OPTGROUP", e[e.OPTION = 82] = "OPTION", e[e.P = 83] = "P", e[e.PARAM = 84] = "PARAM", e[e.PLAINTEXT = 85] = "PLAINTEXT", e[e.PRE = 86] = "PRE", e[e.RB = 87] = "RB", e[e.RP = 88] = "RP", e[e.RT = 89] = "RT", e[e.RTC = 90] = "RTC", e[e.RUBY = 91] = "RUBY", e[e.S = 92] = "S", e[e.SCRIPT = 93] = "SCRIPT", e[e.SEARCH = 94] = "SEARCH", e[e.SECTION = 95] = "SECTION", e[e.SELECT = 96] = "SELECT", e[e.SOURCE = 97] = "SOURCE", e[e.SMALL = 98] = "SMALL", e[e.SPAN = 99] = "SPAN", e[e.STRIKE = 100] = "STRIKE", e[e.STRONG = 101] = "STRONG", e[e.STYLE = 102] = "STYLE", e[e.SUB = 103] = "SUB", e[e.SUMMARY = 104] = "SUMMARY", e[e.SUP = 105] = "SUP", e[e.TABLE = 106] = "TABLE", e[e.TBODY = 107] = "TBODY", e[e.TEMPLATE = 108] = "TEMPLATE", e[e.TEXTAREA = 109] = "TEXTAREA", e[e.TFOOT = 110] = "TFOOT", e[e.TD = 111] = "TD", e[e.TH = 112] = "TH", e[e.THEAD = 113] = "THEAD", e[e.TITLE = 114] = "TITLE", e[e.TR = 115] = "TR", e[e.TRACK = 116] = "TRACK", e[e.TT = 117] = "TT", e[e.U = 118] = "U", e[e.UL = 119] = "UL", e[e.SVG = 120] = "SVG", e[e.VAR = 121] = "VAR", e[e.WBR = 122] = "WBR", e[e.XMP = 123] = "XMP";
})(k ||= {});
var oe = /* @__PURE__ */ new Map([
	[O.A, k.A],
	[O.ADDRESS, k.ADDRESS],
	[O.ANNOTATION_XML, k.ANNOTATION_XML],
	[O.APPLET, k.APPLET],
	[O.AREA, k.AREA],
	[O.ARTICLE, k.ARTICLE],
	[O.ASIDE, k.ASIDE],
	[O.B, k.B],
	[O.BASE, k.BASE],
	[O.BASEFONT, k.BASEFONT],
	[O.BGSOUND, k.BGSOUND],
	[O.BIG, k.BIG],
	[O.BLOCKQUOTE, k.BLOCKQUOTE],
	[O.BODY, k.BODY],
	[O.BR, k.BR],
	[O.BUTTON, k.BUTTON],
	[O.CAPTION, k.CAPTION],
	[O.CENTER, k.CENTER],
	[O.CODE, k.CODE],
	[O.COL, k.COL],
	[O.COLGROUP, k.COLGROUP],
	[O.DD, k.DD],
	[O.DESC, k.DESC],
	[O.DETAILS, k.DETAILS],
	[O.DIALOG, k.DIALOG],
	[O.DIR, k.DIR],
	[O.DIV, k.DIV],
	[O.DL, k.DL],
	[O.DT, k.DT],
	[O.EM, k.EM],
	[O.EMBED, k.EMBED],
	[O.FIELDSET, k.FIELDSET],
	[O.FIGCAPTION, k.FIGCAPTION],
	[O.FIGURE, k.FIGURE],
	[O.FONT, k.FONT],
	[O.FOOTER, k.FOOTER],
	[O.FOREIGN_OBJECT, k.FOREIGN_OBJECT],
	[O.FORM, k.FORM],
	[O.FRAME, k.FRAME],
	[O.FRAMESET, k.FRAMESET],
	[O.H1, k.H1],
	[O.H2, k.H2],
	[O.H3, k.H3],
	[O.H4, k.H4],
	[O.H5, k.H5],
	[O.H6, k.H6],
	[O.HEAD, k.HEAD],
	[O.HEADER, k.HEADER],
	[O.HGROUP, k.HGROUP],
	[O.HR, k.HR],
	[O.HTML, k.HTML],
	[O.I, k.I],
	[O.IMG, k.IMG],
	[O.IMAGE, k.IMAGE],
	[O.INPUT, k.INPUT],
	[O.IFRAME, k.IFRAME],
	[O.KEYGEN, k.KEYGEN],
	[O.LABEL, k.LABEL],
	[O.LI, k.LI],
	[O.LINK, k.LINK],
	[O.LISTING, k.LISTING],
	[O.MAIN, k.MAIN],
	[O.MALIGNMARK, k.MALIGNMARK],
	[O.MARQUEE, k.MARQUEE],
	[O.MATH, k.MATH],
	[O.MENU, k.MENU],
	[O.META, k.META],
	[O.MGLYPH, k.MGLYPH],
	[O.MI, k.MI],
	[O.MO, k.MO],
	[O.MN, k.MN],
	[O.MS, k.MS],
	[O.MTEXT, k.MTEXT],
	[O.NAV, k.NAV],
	[O.NOBR, k.NOBR],
	[O.NOFRAMES, k.NOFRAMES],
	[O.NOEMBED, k.NOEMBED],
	[O.NOSCRIPT, k.NOSCRIPT],
	[O.OBJECT, k.OBJECT],
	[O.OL, k.OL],
	[O.OPTGROUP, k.OPTGROUP],
	[O.OPTION, k.OPTION],
	[O.P, k.P],
	[O.PARAM, k.PARAM],
	[O.PLAINTEXT, k.PLAINTEXT],
	[O.PRE, k.PRE],
	[O.RB, k.RB],
	[O.RP, k.RP],
	[O.RT, k.RT],
	[O.RTC, k.RTC],
	[O.RUBY, k.RUBY],
	[O.S, k.S],
	[O.SCRIPT, k.SCRIPT],
	[O.SEARCH, k.SEARCH],
	[O.SECTION, k.SECTION],
	[O.SELECT, k.SELECT],
	[O.SOURCE, k.SOURCE],
	[O.SMALL, k.SMALL],
	[O.SPAN, k.SPAN],
	[O.STRIKE, k.STRIKE],
	[O.STRONG, k.STRONG],
	[O.STYLE, k.STYLE],
	[O.SUB, k.SUB],
	[O.SUMMARY, k.SUMMARY],
	[O.SUP, k.SUP],
	[O.TABLE, k.TABLE],
	[O.TBODY, k.TBODY],
	[O.TEMPLATE, k.TEMPLATE],
	[O.TEXTAREA, k.TEXTAREA],
	[O.TFOOT, k.TFOOT],
	[O.TD, k.TD],
	[O.TH, k.TH],
	[O.THEAD, k.THEAD],
	[O.TITLE, k.TITLE],
	[O.TR, k.TR],
	[O.TRACK, k.TRACK],
	[O.TT, k.TT],
	[O.U, k.U],
	[O.UL, k.UL],
	[O.SVG, k.SVG],
	[O.VAR, k.VAR],
	[O.WBR, k.WBR],
	[O.XMP, k.XMP]
]);
function se(e) {
	return oe.get(e) ?? k.UNKNOWN;
}
var A = k, ce = {
	[T.HTML]: /* @__PURE__ */ new Set([
		A.ADDRESS,
		A.APPLET,
		A.AREA,
		A.ARTICLE,
		A.ASIDE,
		A.BASE,
		A.BASEFONT,
		A.BGSOUND,
		A.BLOCKQUOTE,
		A.BODY,
		A.BR,
		A.BUTTON,
		A.CAPTION,
		A.CENTER,
		A.COL,
		A.COLGROUP,
		A.DD,
		A.DETAILS,
		A.DIR,
		A.DIV,
		A.DL,
		A.DT,
		A.EMBED,
		A.FIELDSET,
		A.FIGCAPTION,
		A.FIGURE,
		A.FOOTER,
		A.FORM,
		A.FRAME,
		A.FRAMESET,
		A.H1,
		A.H2,
		A.H3,
		A.H4,
		A.H5,
		A.H6,
		A.HEAD,
		A.HEADER,
		A.HGROUP,
		A.HR,
		A.HTML,
		A.IFRAME,
		A.IMG,
		A.INPUT,
		A.LI,
		A.LINK,
		A.LISTING,
		A.MAIN,
		A.MARQUEE,
		A.MENU,
		A.META,
		A.NAV,
		A.NOEMBED,
		A.NOFRAMES,
		A.NOSCRIPT,
		A.OBJECT,
		A.OL,
		A.P,
		A.PARAM,
		A.PLAINTEXT,
		A.PRE,
		A.SCRIPT,
		A.SECTION,
		A.SELECT,
		A.SOURCE,
		A.STYLE,
		A.SUMMARY,
		A.TABLE,
		A.TBODY,
		A.TD,
		A.TEMPLATE,
		A.TEXTAREA,
		A.TFOOT,
		A.TH,
		A.THEAD,
		A.TITLE,
		A.TR,
		A.TRACK,
		A.UL,
		A.WBR,
		A.XMP
	]),
	[T.MATHML]: /* @__PURE__ */ new Set([
		A.MI,
		A.MO,
		A.MN,
		A.MS,
		A.MTEXT,
		A.ANNOTATION_XML
	]),
	[T.SVG]: /* @__PURE__ */ new Set([
		A.TITLE,
		A.FOREIGN_OBJECT,
		A.DESC
	]),
	[T.XLINK]: /* @__PURE__ */ new Set(),
	[T.XML]: /* @__PURE__ */ new Set(),
	[T.XMLNS]: /* @__PURE__ */ new Set()
}, le = /* @__PURE__ */ new Set([
	A.H1,
	A.H2,
	A.H3,
	A.H4,
	A.H5,
	A.H6
]);
O.STYLE, O.SCRIPT, O.XMP, O.IFRAME, O.NOEMBED, O.NOFRAMES, O.PLAINTEXT;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/tokenizer/index.js
var j;
(function(e) {
	e[e.DATA = 0] = "DATA", e[e.RCDATA = 1] = "RCDATA", e[e.RAWTEXT = 2] = "RAWTEXT", e[e.SCRIPT_DATA = 3] = "SCRIPT_DATA", e[e.PLAINTEXT = 4] = "PLAINTEXT", e[e.TAG_OPEN = 5] = "TAG_OPEN", e[e.END_TAG_OPEN = 6] = "END_TAG_OPEN", e[e.TAG_NAME = 7] = "TAG_NAME", e[e.RCDATA_LESS_THAN_SIGN = 8] = "RCDATA_LESS_THAN_SIGN", e[e.RCDATA_END_TAG_OPEN = 9] = "RCDATA_END_TAG_OPEN", e[e.RCDATA_END_TAG_NAME = 10] = "RCDATA_END_TAG_NAME", e[e.RAWTEXT_LESS_THAN_SIGN = 11] = "RAWTEXT_LESS_THAN_SIGN", e[e.RAWTEXT_END_TAG_OPEN = 12] = "RAWTEXT_END_TAG_OPEN", e[e.RAWTEXT_END_TAG_NAME = 13] = "RAWTEXT_END_TAG_NAME", e[e.SCRIPT_DATA_LESS_THAN_SIGN = 14] = "SCRIPT_DATA_LESS_THAN_SIGN", e[e.SCRIPT_DATA_END_TAG_OPEN = 15] = "SCRIPT_DATA_END_TAG_OPEN", e[e.SCRIPT_DATA_END_TAG_NAME = 16] = "SCRIPT_DATA_END_TAG_NAME", e[e.SCRIPT_DATA_ESCAPE_START = 17] = "SCRIPT_DATA_ESCAPE_START", e[e.SCRIPT_DATA_ESCAPE_START_DASH = 18] = "SCRIPT_DATA_ESCAPE_START_DASH", e[e.SCRIPT_DATA_ESCAPED = 19] = "SCRIPT_DATA_ESCAPED", e[e.SCRIPT_DATA_ESCAPED_DASH = 20] = "SCRIPT_DATA_ESCAPED_DASH", e[e.SCRIPT_DATA_ESCAPED_DASH_DASH = 21] = "SCRIPT_DATA_ESCAPED_DASH_DASH", e[e.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN = 22] = "SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN", e[e.SCRIPT_DATA_ESCAPED_END_TAG_OPEN = 23] = "SCRIPT_DATA_ESCAPED_END_TAG_OPEN", e[e.SCRIPT_DATA_ESCAPED_END_TAG_NAME = 24] = "SCRIPT_DATA_ESCAPED_END_TAG_NAME", e[e.SCRIPT_DATA_DOUBLE_ESCAPE_START = 25] = "SCRIPT_DATA_DOUBLE_ESCAPE_START", e[e.SCRIPT_DATA_DOUBLE_ESCAPED = 26] = "SCRIPT_DATA_DOUBLE_ESCAPED", e[e.SCRIPT_DATA_DOUBLE_ESCAPED_DASH = 27] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH", e[e.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH = 28] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH", e[e.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN = 29] = "SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN", e[e.SCRIPT_DATA_DOUBLE_ESCAPE_END = 30] = "SCRIPT_DATA_DOUBLE_ESCAPE_END", e[e.BEFORE_ATTRIBUTE_NAME = 31] = "BEFORE_ATTRIBUTE_NAME", e[e.ATTRIBUTE_NAME = 32] = "ATTRIBUTE_NAME", e[e.AFTER_ATTRIBUTE_NAME = 33] = "AFTER_ATTRIBUTE_NAME", e[e.BEFORE_ATTRIBUTE_VALUE = 34] = "BEFORE_ATTRIBUTE_VALUE", e[e.ATTRIBUTE_VALUE_DOUBLE_QUOTED = 35] = "ATTRIBUTE_VALUE_DOUBLE_QUOTED", e[e.ATTRIBUTE_VALUE_SINGLE_QUOTED = 36] = "ATTRIBUTE_VALUE_SINGLE_QUOTED", e[e.ATTRIBUTE_VALUE_UNQUOTED = 37] = "ATTRIBUTE_VALUE_UNQUOTED", e[e.AFTER_ATTRIBUTE_VALUE_QUOTED = 38] = "AFTER_ATTRIBUTE_VALUE_QUOTED", e[e.SELF_CLOSING_START_TAG = 39] = "SELF_CLOSING_START_TAG", e[e.BOGUS_COMMENT = 40] = "BOGUS_COMMENT", e[e.MARKUP_DECLARATION_OPEN = 41] = "MARKUP_DECLARATION_OPEN", e[e.COMMENT_START = 42] = "COMMENT_START", e[e.COMMENT_START_DASH = 43] = "COMMENT_START_DASH", e[e.COMMENT = 44] = "COMMENT", e[e.COMMENT_LESS_THAN_SIGN = 45] = "COMMENT_LESS_THAN_SIGN", e[e.COMMENT_LESS_THAN_SIGN_BANG = 46] = "COMMENT_LESS_THAN_SIGN_BANG", e[e.COMMENT_LESS_THAN_SIGN_BANG_DASH = 47] = "COMMENT_LESS_THAN_SIGN_BANG_DASH", e[e.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH = 48] = "COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH", e[e.COMMENT_END_DASH = 49] = "COMMENT_END_DASH", e[e.COMMENT_END = 50] = "COMMENT_END", e[e.COMMENT_END_BANG = 51] = "COMMENT_END_BANG", e[e.DOCTYPE = 52] = "DOCTYPE", e[e.BEFORE_DOCTYPE_NAME = 53] = "BEFORE_DOCTYPE_NAME", e[e.DOCTYPE_NAME = 54] = "DOCTYPE_NAME", e[e.AFTER_DOCTYPE_NAME = 55] = "AFTER_DOCTYPE_NAME", e[e.AFTER_DOCTYPE_PUBLIC_KEYWORD = 56] = "AFTER_DOCTYPE_PUBLIC_KEYWORD", e[e.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER = 57] = "BEFORE_DOCTYPE_PUBLIC_IDENTIFIER", e[e.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED = 58] = "DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED", e[e.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED = 59] = "DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED", e[e.AFTER_DOCTYPE_PUBLIC_IDENTIFIER = 60] = "AFTER_DOCTYPE_PUBLIC_IDENTIFIER", e[e.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS = 61] = "BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS", e[e.AFTER_DOCTYPE_SYSTEM_KEYWORD = 62] = "AFTER_DOCTYPE_SYSTEM_KEYWORD", e[e.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER = 63] = "BEFORE_DOCTYPE_SYSTEM_IDENTIFIER", e[e.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED = 64] = "DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED", e[e.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED = 65] = "DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED", e[e.AFTER_DOCTYPE_SYSTEM_IDENTIFIER = 66] = "AFTER_DOCTYPE_SYSTEM_IDENTIFIER", e[e.BOGUS_DOCTYPE = 67] = "BOGUS_DOCTYPE", e[e.CDATA_SECTION = 68] = "CDATA_SECTION", e[e.CDATA_SECTION_BRACKET = 69] = "CDATA_SECTION_BRACKET", e[e.CDATA_SECTION_END = 70] = "CDATA_SECTION_END", e[e.CHARACTER_REFERENCE = 71] = "CHARACTER_REFERENCE", e[e.AMBIGUOUS_AMPERSAND = 72] = "AMBIGUOUS_AMPERSAND";
})(j ||= {});
var M = {
	DATA: j.DATA,
	RCDATA: j.RCDATA,
	RAWTEXT: j.RAWTEXT,
	SCRIPT_DATA: j.SCRIPT_DATA,
	PLAINTEXT: j.PLAINTEXT,
	CDATA_SECTION: j.CDATA_SECTION
};
function ue(e) {
	return e >= a.DIGIT_0 && e <= a.DIGIT_9;
}
function N(e) {
	return e >= a.LATIN_CAPITAL_A && e <= a.LATIN_CAPITAL_Z;
}
function de(e) {
	return e >= a.LATIN_SMALL_A && e <= a.LATIN_SMALL_Z;
}
function P(e) {
	return de(e) || N(e);
}
function fe(e) {
	return P(e) || ue(e);
}
function pe(e) {
	return e + 32;
}
function me(e) {
	return e === a.SPACE || e === a.LINE_FEED || e === a.TABULATION || e === a.FORM_FEED;
}
function he(e) {
	return me(e) || e === a.SOLIDUS || e === a.GREATER_THAN_SIGN;
}
function ge(e) {
	return e === a.NULL ? f.nullCharacterReference : e > 1114111 ? f.characterReferenceOutsideUnicodeRange : s(e) ? f.surrogateCharacterReference : d(e) ? f.noncharacterCharacterReference : u(e) || e === a.CARRIAGE_RETURN ? f.controlCharacterReference : null;
}
var _e = class {
	constructor(e, t) {
		this.options = e, this.handler = t, this.paused = !1, this.inLoop = !1, this.inForeignNode = !1, this.lastStartTagName = "", this.active = !1, this.state = j.DATA, this.returnState = j.DATA, this.entityStartPos = 0, this.consumedAfterSnapshot = -1, this.currentCharacterToken = null, this.currentToken = null, this.currentAttr = {
			name: "",
			value: ""
		}, this.preprocessor = new m(t), this.currentLocation = this.getCurrentLocation(-1), this.entityDecoder = new ie(_, (e, t) => {
			this.preprocessor.pos = this.entityStartPos + t - 1, this._flushCodePointConsumedAsCharacterReference(e);
		}, t.onParseError ? {
			missingSemicolonAfterCharacterReference: () => {
				this._err(f.missingSemicolonAfterCharacterReference, 1);
			},
			absenceOfDigitsInNumericCharacterReference: (e) => {
				this._err(f.absenceOfDigitsInNumericCharacterReference, this.entityStartPos - this.preprocessor.pos + e);
			},
			validateNumericCharacterReference: (e) => {
				let t = ge(e);
				t && this._err(t, 1);
			}
		} : void 0);
	}
	_err(e, t = 0) {
		var n, r;
		(r = (n = this.handler).onParseError) == null || r.call(n, this.preprocessor.getError(e, t));
	}
	getCurrentLocation(e) {
		return this.options.sourceCodeLocationInfo ? {
			startLine: this.preprocessor.line,
			startCol: this.preprocessor.col - e,
			startOffset: this.preprocessor.offset - e,
			endLine: -1,
			endCol: -1,
			endOffset: -1
		} : null;
	}
	_runParsingLoop() {
		if (!this.inLoop) {
			for (this.inLoop = !0; this.active && !this.paused;) {
				this.consumedAfterSnapshot = 0;
				let e = this._consume();
				this._ensureHibernation() || this._callState(e);
			}
			this.inLoop = !1;
		}
	}
	pause() {
		this.paused = !0;
	}
	resume(e) {
		if (!this.paused) throw Error("Parser was already resumed");
		this.paused = !1, !this.inLoop && (this._runParsingLoop(), this.paused || e?.());
	}
	write(e, t, n) {
		this.active = !0, this.preprocessor.write(e, t), this._runParsingLoop(), this.paused || n?.();
	}
	insertHtmlAtCurrentPos(e) {
		this.active = !0, this.preprocessor.insertHtmlAtCurrentPos(e), this._runParsingLoop();
	}
	_ensureHibernation() {
		return this.preprocessor.endOfChunkHit ? (this.preprocessor.retreat(this.consumedAfterSnapshot), this.consumedAfterSnapshot = 0, this.active = !1, !0) : !1;
	}
	_consume() {
		return this.consumedAfterSnapshot++, this.preprocessor.advance();
	}
	_advanceBy(e) {
		this.consumedAfterSnapshot += e;
		for (let t = 0; t < e; t++) this.preprocessor.advance();
	}
	_consumeSequenceIfMatch(e, t) {
		return this.preprocessor.startsWith(e, t) ? (this._advanceBy(e.length - 1), !0) : !1;
	}
	_createStartTagToken() {
		this.currentToken = {
			type: h.START_TAG,
			tagName: "",
			tagID: k.UNKNOWN,
			selfClosing: !1,
			ackSelfClosing: !1,
			attrs: [],
			location: this.getCurrentLocation(1)
		};
	}
	_createEndTagToken() {
		this.currentToken = {
			type: h.END_TAG,
			tagName: "",
			tagID: k.UNKNOWN,
			selfClosing: !1,
			ackSelfClosing: !1,
			attrs: [],
			location: this.getCurrentLocation(2)
		};
	}
	_createCommentToken(e) {
		this.currentToken = {
			type: h.COMMENT,
			data: "",
			location: this.getCurrentLocation(e)
		};
	}
	_createDoctypeToken(e) {
		this.currentToken = {
			type: h.DOCTYPE,
			name: e,
			forceQuirks: !1,
			publicId: null,
			systemId: null,
			location: this.currentLocation
		};
	}
	_createCharacterToken(e, t) {
		this.currentCharacterToken = {
			type: e,
			chars: t,
			location: this.currentLocation
		};
	}
	_createAttr(e) {
		this.currentAttr = {
			name: e,
			value: ""
		}, this.currentLocation = this.getCurrentLocation(0);
	}
	_leaveAttrName() {
		var e;
		let t = this.currentToken;
		if (g(t, this.currentAttr.name) === null) {
			if (t.attrs.push(this.currentAttr), t.location && this.currentLocation) {
				let n = (e = t.location).attrs ?? (e.attrs = Object.create(null));
				n[this.currentAttr.name] = this.currentLocation, this._leaveAttrValue();
			}
		} else this._err(f.duplicateAttribute);
	}
	_leaveAttrValue() {
		this.currentLocation && (this.currentLocation.endLine = this.preprocessor.line, this.currentLocation.endCol = this.preprocessor.col, this.currentLocation.endOffset = this.preprocessor.offset);
	}
	prepareToken(e) {
		this._emitCurrentCharacterToken(e.location), this.currentToken = null, e.location && (e.location.endLine = this.preprocessor.line, e.location.endCol = this.preprocessor.col + 1, e.location.endOffset = this.preprocessor.offset + 1), this.currentLocation = this.getCurrentLocation(-1);
	}
	emitCurrentTagToken() {
		let e = this.currentToken;
		this.prepareToken(e), e.tagID = se(e.tagName), e.type === h.START_TAG ? (this.lastStartTagName = e.tagName, this.handler.onStartTag(e)) : (e.attrs.length > 0 && this._err(f.endTagWithAttributes), e.selfClosing && this._err(f.endTagWithTrailingSolidus), this.handler.onEndTag(e)), this.preprocessor.dropParsedChunk();
	}
	emitCurrentComment(e) {
		this.prepareToken(e), this.handler.onComment(e), this.preprocessor.dropParsedChunk();
	}
	emitCurrentDoctype(e) {
		this.prepareToken(e), this.handler.onDoctype(e), this.preprocessor.dropParsedChunk();
	}
	_emitCurrentCharacterToken(e) {
		if (this.currentCharacterToken) {
			switch (e && this.currentCharacterToken.location && (this.currentCharacterToken.location.endLine = e.startLine, this.currentCharacterToken.location.endCol = e.startCol, this.currentCharacterToken.location.endOffset = e.startOffset), this.currentCharacterToken.type) {
				case h.CHARACTER:
					this.handler.onCharacter(this.currentCharacterToken);
					break;
				case h.NULL_CHARACTER:
					this.handler.onNullCharacter(this.currentCharacterToken);
					break;
				case h.WHITESPACE_CHARACTER: this.handler.onWhitespaceCharacter(this.currentCharacterToken);
			}
			this.currentCharacterToken = null;
		}
	}
	_emitEOFToken() {
		let e = this.getCurrentLocation(0);
		e && (e.endLine = e.startLine, e.endCol = e.startCol, e.endOffset = e.startOffset), this._emitCurrentCharacterToken(e), this.handler.onEof({
			type: h.EOF,
			location: e
		}), this.active = !1;
	}
	_appendCharToCurrentCharacterToken(e, t) {
		if (this.currentCharacterToken) {
			if (this.currentCharacterToken.type === e) {
				this.currentCharacterToken.chars += t;
				return;
			}
			this.currentLocation = this.getCurrentLocation(0), this._emitCurrentCharacterToken(this.currentLocation), this.preprocessor.dropParsedChunk();
		}
		this._createCharacterToken(e, t);
	}
	_emitCodePoint(e) {
		let t = me(e) ? h.WHITESPACE_CHARACTER : e === a.NULL ? h.NULL_CHARACTER : h.CHARACTER;
		this._appendCharToCurrentCharacterToken(t, String.fromCodePoint(e));
	}
	_emitChars(e) {
		this._appendCharToCurrentCharacterToken(h.CHARACTER, e);
	}
	_startCharacterReference() {
		this.returnState = this.state, this.state = j.CHARACTER_REFERENCE, this.entityStartPos = this.preprocessor.pos, this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute() ? w.Attribute : w.Legacy);
	}
	_isCharacterReferenceInAttribute() {
		return this.returnState === j.ATTRIBUTE_VALUE_DOUBLE_QUOTED || this.returnState === j.ATTRIBUTE_VALUE_SINGLE_QUOTED || this.returnState === j.ATTRIBUTE_VALUE_UNQUOTED;
	}
	_flushCodePointConsumedAsCharacterReference(e) {
		this._isCharacterReferenceInAttribute() ? this.currentAttr.value += String.fromCodePoint(e) : this._emitCodePoint(e);
	}
	_callState(e) {
		switch (this.state) {
			case j.DATA:
				this._stateData(e);
				break;
			case j.RCDATA:
				this._stateRcdata(e);
				break;
			case j.RAWTEXT:
				this._stateRawtext(e);
				break;
			case j.SCRIPT_DATA:
				this._stateScriptData(e);
				break;
			case j.PLAINTEXT:
				this._statePlaintext(e);
				break;
			case j.TAG_OPEN:
				this._stateTagOpen(e);
				break;
			case j.END_TAG_OPEN:
				this._stateEndTagOpen(e);
				break;
			case j.TAG_NAME:
				this._stateTagName(e);
				break;
			case j.RCDATA_LESS_THAN_SIGN:
				this._stateRcdataLessThanSign(e);
				break;
			case j.RCDATA_END_TAG_OPEN:
				this._stateRcdataEndTagOpen(e);
				break;
			case j.RCDATA_END_TAG_NAME:
				this._stateRcdataEndTagName(e);
				break;
			case j.RAWTEXT_LESS_THAN_SIGN:
				this._stateRawtextLessThanSign(e);
				break;
			case j.RAWTEXT_END_TAG_OPEN:
				this._stateRawtextEndTagOpen(e);
				break;
			case j.RAWTEXT_END_TAG_NAME:
				this._stateRawtextEndTagName(e);
				break;
			case j.SCRIPT_DATA_LESS_THAN_SIGN:
				this._stateScriptDataLessThanSign(e);
				break;
			case j.SCRIPT_DATA_END_TAG_OPEN:
				this._stateScriptDataEndTagOpen(e);
				break;
			case j.SCRIPT_DATA_END_TAG_NAME:
				this._stateScriptDataEndTagName(e);
				break;
			case j.SCRIPT_DATA_ESCAPE_START:
				this._stateScriptDataEscapeStart(e);
				break;
			case j.SCRIPT_DATA_ESCAPE_START_DASH:
				this._stateScriptDataEscapeStartDash(e);
				break;
			case j.SCRIPT_DATA_ESCAPED:
				this._stateScriptDataEscaped(e);
				break;
			case j.SCRIPT_DATA_ESCAPED_DASH:
				this._stateScriptDataEscapedDash(e);
				break;
			case j.SCRIPT_DATA_ESCAPED_DASH_DASH:
				this._stateScriptDataEscapedDashDash(e);
				break;
			case j.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:
				this._stateScriptDataEscapedLessThanSign(e);
				break;
			case j.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:
				this._stateScriptDataEscapedEndTagOpen(e);
				break;
			case j.SCRIPT_DATA_ESCAPED_END_TAG_NAME:
				this._stateScriptDataEscapedEndTagName(e);
				break;
			case j.SCRIPT_DATA_DOUBLE_ESCAPE_START:
				this._stateScriptDataDoubleEscapeStart(e);
				break;
			case j.SCRIPT_DATA_DOUBLE_ESCAPED:
				this._stateScriptDataDoubleEscaped(e);
				break;
			case j.SCRIPT_DATA_DOUBLE_ESCAPED_DASH:
				this._stateScriptDataDoubleEscapedDash(e);
				break;
			case j.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH:
				this._stateScriptDataDoubleEscapedDashDash(e);
				break;
			case j.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN:
				this._stateScriptDataDoubleEscapedLessThanSign(e);
				break;
			case j.SCRIPT_DATA_DOUBLE_ESCAPE_END:
				this._stateScriptDataDoubleEscapeEnd(e);
				break;
			case j.BEFORE_ATTRIBUTE_NAME:
				this._stateBeforeAttributeName(e);
				break;
			case j.ATTRIBUTE_NAME:
				this._stateAttributeName(e);
				break;
			case j.AFTER_ATTRIBUTE_NAME:
				this._stateAfterAttributeName(e);
				break;
			case j.BEFORE_ATTRIBUTE_VALUE:
				this._stateBeforeAttributeValue(e);
				break;
			case j.ATTRIBUTE_VALUE_DOUBLE_QUOTED:
				this._stateAttributeValueDoubleQuoted(e);
				break;
			case j.ATTRIBUTE_VALUE_SINGLE_QUOTED:
				this._stateAttributeValueSingleQuoted(e);
				break;
			case j.ATTRIBUTE_VALUE_UNQUOTED:
				this._stateAttributeValueUnquoted(e);
				break;
			case j.AFTER_ATTRIBUTE_VALUE_QUOTED:
				this._stateAfterAttributeValueQuoted(e);
				break;
			case j.SELF_CLOSING_START_TAG:
				this._stateSelfClosingStartTag(e);
				break;
			case j.BOGUS_COMMENT:
				this._stateBogusComment(e);
				break;
			case j.MARKUP_DECLARATION_OPEN:
				this._stateMarkupDeclarationOpen(e);
				break;
			case j.COMMENT_START:
				this._stateCommentStart(e);
				break;
			case j.COMMENT_START_DASH:
				this._stateCommentStartDash(e);
				break;
			case j.COMMENT:
				this._stateComment(e);
				break;
			case j.COMMENT_LESS_THAN_SIGN:
				this._stateCommentLessThanSign(e);
				break;
			case j.COMMENT_LESS_THAN_SIGN_BANG:
				this._stateCommentLessThanSignBang(e);
				break;
			case j.COMMENT_LESS_THAN_SIGN_BANG_DASH:
				this._stateCommentLessThanSignBangDash(e);
				break;
			case j.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:
				this._stateCommentLessThanSignBangDashDash(e);
				break;
			case j.COMMENT_END_DASH:
				this._stateCommentEndDash(e);
				break;
			case j.COMMENT_END:
				this._stateCommentEnd(e);
				break;
			case j.COMMENT_END_BANG:
				this._stateCommentEndBang(e);
				break;
			case j.DOCTYPE:
				this._stateDoctype(e);
				break;
			case j.BEFORE_DOCTYPE_NAME:
				this._stateBeforeDoctypeName(e);
				break;
			case j.DOCTYPE_NAME:
				this._stateDoctypeName(e);
				break;
			case j.AFTER_DOCTYPE_NAME:
				this._stateAfterDoctypeName(e);
				break;
			case j.AFTER_DOCTYPE_PUBLIC_KEYWORD:
				this._stateAfterDoctypePublicKeyword(e);
				break;
			case j.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER:
				this._stateBeforeDoctypePublicIdentifier(e);
				break;
			case j.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED:
				this._stateDoctypePublicIdentifierDoubleQuoted(e);
				break;
			case j.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED:
				this._stateDoctypePublicIdentifierSingleQuoted(e);
				break;
			case j.AFTER_DOCTYPE_PUBLIC_IDENTIFIER:
				this._stateAfterDoctypePublicIdentifier(e);
				break;
			case j.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS:
				this._stateBetweenDoctypePublicAndSystemIdentifiers(e);
				break;
			case j.AFTER_DOCTYPE_SYSTEM_KEYWORD:
				this._stateAfterDoctypeSystemKeyword(e);
				break;
			case j.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER:
				this._stateBeforeDoctypeSystemIdentifier(e);
				break;
			case j.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED:
				this._stateDoctypeSystemIdentifierDoubleQuoted(e);
				break;
			case j.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED:
				this._stateDoctypeSystemIdentifierSingleQuoted(e);
				break;
			case j.AFTER_DOCTYPE_SYSTEM_IDENTIFIER:
				this._stateAfterDoctypeSystemIdentifier(e);
				break;
			case j.BOGUS_DOCTYPE:
				this._stateBogusDoctype(e);
				break;
			case j.CDATA_SECTION:
				this._stateCdataSection(e);
				break;
			case j.CDATA_SECTION_BRACKET:
				this._stateCdataSectionBracket(e);
				break;
			case j.CDATA_SECTION_END:
				this._stateCdataSectionEnd(e);
				break;
			case j.CHARACTER_REFERENCE:
				this._stateCharacterReference();
				break;
			case j.AMBIGUOUS_AMPERSAND:
				this._stateAmbiguousAmpersand(e);
				break;
			default: throw Error("Unknown state");
		}
	}
	_stateData(e) {
		switch (e) {
			case a.LESS_THAN_SIGN:
				this.state = j.TAG_OPEN;
				break;
			case a.AMPERSAND:
				this._startCharacterReference();
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitCodePoint(e);
				break;
			case a.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateRcdata(e) {
		switch (e) {
			case a.AMPERSAND:
				this._startCharacterReference();
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.RCDATA_LESS_THAN_SIGN;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitChars("�");
				break;
			case a.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateRawtext(e) {
		switch (e) {
			case a.LESS_THAN_SIGN:
				this.state = j.RAWTEXT_LESS_THAN_SIGN;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitChars("�");
				break;
			case a.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateScriptData(e) {
		switch (e) {
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_LESS_THAN_SIGN;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitChars("�");
				break;
			case a.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_statePlaintext(e) {
		switch (e) {
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitChars("�");
				break;
			case a.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateTagOpen(e) {
		if (P(e)) this._createStartTagToken(), this.state = j.TAG_NAME, this._stateTagName(e);
		else switch (e) {
			case a.EXCLAMATION_MARK:
				this.state = j.MARKUP_DECLARATION_OPEN;
				break;
			case a.SOLIDUS:
				this.state = j.END_TAG_OPEN;
				break;
			case a.QUESTION_MARK:
				this._err(f.unexpectedQuestionMarkInsteadOfTagName), this._createCommentToken(1), this.state = j.BOGUS_COMMENT, this._stateBogusComment(e);
				break;
			case a.EOF:
				this._err(f.eofBeforeTagName), this._emitChars("<"), this._emitEOFToken();
				break;
			default: this._err(f.invalidFirstCharacterOfTagName), this._emitChars("<"), this.state = j.DATA, this._stateData(e);
		}
	}
	_stateEndTagOpen(e) {
		if (P(e)) this._createEndTagToken(), this.state = j.TAG_NAME, this._stateTagName(e);
		else switch (e) {
			case a.GREATER_THAN_SIGN:
				this._err(f.missingEndTagName), this.state = j.DATA;
				break;
			case a.EOF:
				this._err(f.eofBeforeTagName), this._emitChars("</"), this._emitEOFToken();
				break;
			default: this._err(f.invalidFirstCharacterOfTagName), this._createCommentToken(2), this.state = j.BOGUS_COMMENT, this._stateBogusComment(e);
		}
	}
	_stateTagName(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this.state = j.BEFORE_ATTRIBUTE_NAME;
				break;
			case a.SOLIDUS:
				this.state = j.SELF_CLOSING_START_TAG;
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentTagToken();
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.tagName += "�";
				break;
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: t.tagName += String.fromCodePoint(N(e) ? pe(e) : e);
		}
	}
	_stateRcdataLessThanSign(e) {
		e === a.SOLIDUS ? this.state = j.RCDATA_END_TAG_OPEN : (this._emitChars("<"), this.state = j.RCDATA, this._stateRcdata(e));
	}
	_stateRcdataEndTagOpen(e) {
		P(e) ? (this.state = j.RCDATA_END_TAG_NAME, this._stateRcdataEndTagName(e)) : (this._emitChars("</"), this.state = j.RCDATA, this._stateRcdata(e));
	}
	handleSpecialEndTag(e) {
		if (!this.preprocessor.startsWith(this.lastStartTagName, !1)) return !this._ensureHibernation();
		this._createEndTagToken();
		let t = this.currentToken;
		switch (t.tagName = this.lastStartTagName, this.preprocessor.peek(this.lastStartTagName.length)) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: return this._advanceBy(this.lastStartTagName.length), this.state = j.BEFORE_ATTRIBUTE_NAME, !1;
			case a.SOLIDUS: return this._advanceBy(this.lastStartTagName.length), this.state = j.SELF_CLOSING_START_TAG, !1;
			case a.GREATER_THAN_SIGN: return this._advanceBy(this.lastStartTagName.length), this.emitCurrentTagToken(), this.state = j.DATA, !1;
			default: return !this._ensureHibernation();
		}
	}
	_stateRcdataEndTagName(e) {
		this.handleSpecialEndTag(e) && (this._emitChars("</"), this.state = j.RCDATA, this._stateRcdata(e));
	}
	_stateRawtextLessThanSign(e) {
		e === a.SOLIDUS ? this.state = j.RAWTEXT_END_TAG_OPEN : (this._emitChars("<"), this.state = j.RAWTEXT, this._stateRawtext(e));
	}
	_stateRawtextEndTagOpen(e) {
		P(e) ? (this.state = j.RAWTEXT_END_TAG_NAME, this._stateRawtextEndTagName(e)) : (this._emitChars("</"), this.state = j.RAWTEXT, this._stateRawtext(e));
	}
	_stateRawtextEndTagName(e) {
		this.handleSpecialEndTag(e) && (this._emitChars("</"), this.state = j.RAWTEXT, this._stateRawtext(e));
	}
	_stateScriptDataLessThanSign(e) {
		switch (e) {
			case a.SOLIDUS:
				this.state = j.SCRIPT_DATA_END_TAG_OPEN;
				break;
			case a.EXCLAMATION_MARK:
				this.state = j.SCRIPT_DATA_ESCAPE_START, this._emitChars("<!");
				break;
			default: this._emitChars("<"), this.state = j.SCRIPT_DATA, this._stateScriptData(e);
		}
	}
	_stateScriptDataEndTagOpen(e) {
		P(e) ? (this.state = j.SCRIPT_DATA_END_TAG_NAME, this._stateScriptDataEndTagName(e)) : (this._emitChars("</"), this.state = j.SCRIPT_DATA, this._stateScriptData(e));
	}
	_stateScriptDataEndTagName(e) {
		this.handleSpecialEndTag(e) && (this._emitChars("</"), this.state = j.SCRIPT_DATA, this._stateScriptData(e));
	}
	_stateScriptDataEscapeStart(e) {
		e === a.HYPHEN_MINUS ? (this.state = j.SCRIPT_DATA_ESCAPE_START_DASH, this._emitChars("-")) : (this.state = j.SCRIPT_DATA, this._stateScriptData(e));
	}
	_stateScriptDataEscapeStartDash(e) {
		e === a.HYPHEN_MINUS ? (this.state = j.SCRIPT_DATA_ESCAPED_DASH_DASH, this._emitChars("-")) : (this.state = j.SCRIPT_DATA, this._stateScriptData(e));
	}
	_stateScriptDataEscaped(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.SCRIPT_DATA_ESCAPED_DASH, this._emitChars("-");
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitChars("�");
				break;
			case a.EOF:
				this._err(f.eofInScriptHtmlCommentLikeText), this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateScriptDataEscapedDash(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.SCRIPT_DATA_ESCAPED_DASH_DASH, this._emitChars("-");
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.state = j.SCRIPT_DATA_ESCAPED, this._emitChars("�");
				break;
			case a.EOF:
				this._err(f.eofInScriptHtmlCommentLikeText), this._emitEOFToken();
				break;
			default: this.state = j.SCRIPT_DATA_ESCAPED, this._emitCodePoint(e);
		}
	}
	_stateScriptDataEscapedDashDash(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this._emitChars("-");
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.SCRIPT_DATA, this._emitChars(">");
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.state = j.SCRIPT_DATA_ESCAPED, this._emitChars("�");
				break;
			case a.EOF:
				this._err(f.eofInScriptHtmlCommentLikeText), this._emitEOFToken();
				break;
			default: this.state = j.SCRIPT_DATA_ESCAPED, this._emitCodePoint(e);
		}
	}
	_stateScriptDataEscapedLessThanSign(e) {
		e === a.SOLIDUS ? this.state = j.SCRIPT_DATA_ESCAPED_END_TAG_OPEN : P(e) ? (this._emitChars("<"), this.state = j.SCRIPT_DATA_DOUBLE_ESCAPE_START, this._stateScriptDataDoubleEscapeStart(e)) : (this._emitChars("<"), this.state = j.SCRIPT_DATA_ESCAPED, this._stateScriptDataEscaped(e));
	}
	_stateScriptDataEscapedEndTagOpen(e) {
		P(e) ? (this.state = j.SCRIPT_DATA_ESCAPED_END_TAG_NAME, this._stateScriptDataEscapedEndTagName(e)) : (this._emitChars("</"), this.state = j.SCRIPT_DATA_ESCAPED, this._stateScriptDataEscaped(e));
	}
	_stateScriptDataEscapedEndTagName(e) {
		this.handleSpecialEndTag(e) && (this._emitChars("</"), this.state = j.SCRIPT_DATA_ESCAPED, this._stateScriptDataEscaped(e));
	}
	_stateScriptDataDoubleEscapeStart(e) {
		if (this.preprocessor.startsWith(o.SCRIPT, !1) && he(this.preprocessor.peek(o.SCRIPT.length))) {
			this._emitCodePoint(e);
			for (let e = 0; e < o.SCRIPT.length; e++) this._emitCodePoint(this._consume());
			this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED;
		} else this._ensureHibernation() || (this.state = j.SCRIPT_DATA_ESCAPED, this._stateScriptDataEscaped(e));
	}
	_stateScriptDataDoubleEscaped(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED_DASH, this._emitChars("-");
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN, this._emitChars("<");
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._emitChars("�");
				break;
			case a.EOF:
				this._err(f.eofInScriptHtmlCommentLikeText), this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateScriptDataDoubleEscapedDash(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH, this._emitChars("-");
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN, this._emitChars("<");
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED, this._emitChars("�");
				break;
			case a.EOF:
				this._err(f.eofInScriptHtmlCommentLikeText), this._emitEOFToken();
				break;
			default: this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED, this._emitCodePoint(e);
		}
	}
	_stateScriptDataDoubleEscapedDashDash(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this._emitChars("-");
				break;
			case a.LESS_THAN_SIGN:
				this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN, this._emitChars("<");
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.SCRIPT_DATA, this._emitChars(">");
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED, this._emitChars("�");
				break;
			case a.EOF:
				this._err(f.eofInScriptHtmlCommentLikeText), this._emitEOFToken();
				break;
			default: this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED, this._emitCodePoint(e);
		}
	}
	_stateScriptDataDoubleEscapedLessThanSign(e) {
		e === a.SOLIDUS ? (this.state = j.SCRIPT_DATA_DOUBLE_ESCAPE_END, this._emitChars("/")) : (this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED, this._stateScriptDataDoubleEscaped(e));
	}
	_stateScriptDataDoubleEscapeEnd(e) {
		if (this.preprocessor.startsWith(o.SCRIPT, !1) && he(this.preprocessor.peek(o.SCRIPT.length))) {
			this._emitCodePoint(e);
			for (let e = 0; e < o.SCRIPT.length; e++) this._emitCodePoint(this._consume());
			this.state = j.SCRIPT_DATA_ESCAPED;
		} else this._ensureHibernation() || (this.state = j.SCRIPT_DATA_DOUBLE_ESCAPED, this._stateScriptDataDoubleEscaped(e));
	}
	_stateBeforeAttributeName(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.SOLIDUS:
			case a.GREATER_THAN_SIGN:
			case a.EOF:
				this.state = j.AFTER_ATTRIBUTE_NAME, this._stateAfterAttributeName(e);
				break;
			case a.EQUALS_SIGN:
				this._err(f.unexpectedEqualsSignBeforeAttributeName), this._createAttr("="), this.state = j.ATTRIBUTE_NAME;
				break;
			default: this._createAttr(""), this.state = j.ATTRIBUTE_NAME, this._stateAttributeName(e);
		}
	}
	_stateAttributeName(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
			case a.SOLIDUS:
			case a.GREATER_THAN_SIGN:
			case a.EOF:
				this._leaveAttrName(), this.state = j.AFTER_ATTRIBUTE_NAME, this._stateAfterAttributeName(e);
				break;
			case a.EQUALS_SIGN:
				this._leaveAttrName(), this.state = j.BEFORE_ATTRIBUTE_VALUE;
				break;
			case a.QUOTATION_MARK:
			case a.APOSTROPHE:
			case a.LESS_THAN_SIGN:
				this._err(f.unexpectedCharacterInAttributeName), this.currentAttr.name += String.fromCodePoint(e);
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.currentAttr.name += "�";
				break;
			default: this.currentAttr.name += String.fromCodePoint(N(e) ? pe(e) : e);
		}
	}
	_stateAfterAttributeName(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.SOLIDUS:
				this.state = j.SELF_CLOSING_START_TAG;
				break;
			case a.EQUALS_SIGN:
				this.state = j.BEFORE_ATTRIBUTE_VALUE;
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentTagToken();
				break;
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: this._createAttr(""), this.state = j.ATTRIBUTE_NAME, this._stateAttributeName(e);
		}
	}
	_stateBeforeAttributeValue(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.QUOTATION_MARK:
				this.state = j.ATTRIBUTE_VALUE_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				this.state = j.ATTRIBUTE_VALUE_SINGLE_QUOTED;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.missingAttributeValue), this.state = j.DATA, this.emitCurrentTagToken();
				break;
			default: this.state = j.ATTRIBUTE_VALUE_UNQUOTED, this._stateAttributeValueUnquoted(e);
		}
	}
	_stateAttributeValueDoubleQuoted(e) {
		switch (e) {
			case a.QUOTATION_MARK:
				this.state = j.AFTER_ATTRIBUTE_VALUE_QUOTED;
				break;
			case a.AMPERSAND:
				this._startCharacterReference();
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.currentAttr.value += "�";
				break;
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: this.currentAttr.value += String.fromCodePoint(e);
		}
	}
	_stateAttributeValueSingleQuoted(e) {
		switch (e) {
			case a.APOSTROPHE:
				this.state = j.AFTER_ATTRIBUTE_VALUE_QUOTED;
				break;
			case a.AMPERSAND:
				this._startCharacterReference();
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.currentAttr.value += "�";
				break;
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: this.currentAttr.value += String.fromCodePoint(e);
		}
	}
	_stateAttributeValueUnquoted(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this._leaveAttrValue(), this.state = j.BEFORE_ATTRIBUTE_NAME;
				break;
			case a.AMPERSAND:
				this._startCharacterReference();
				break;
			case a.GREATER_THAN_SIGN:
				this._leaveAttrValue(), this.state = j.DATA, this.emitCurrentTagToken();
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this.currentAttr.value += "�";
				break;
			case a.QUOTATION_MARK:
			case a.APOSTROPHE:
			case a.LESS_THAN_SIGN:
			case a.EQUALS_SIGN:
			case a.GRAVE_ACCENT:
				this._err(f.unexpectedCharacterInUnquotedAttributeValue), this.currentAttr.value += String.fromCodePoint(e);
				break;
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: this.currentAttr.value += String.fromCodePoint(e);
		}
	}
	_stateAfterAttributeValueQuoted(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this._leaveAttrValue(), this.state = j.BEFORE_ATTRIBUTE_NAME;
				break;
			case a.SOLIDUS:
				this._leaveAttrValue(), this.state = j.SELF_CLOSING_START_TAG;
				break;
			case a.GREATER_THAN_SIGN:
				this._leaveAttrValue(), this.state = j.DATA, this.emitCurrentTagToken();
				break;
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: this._err(f.missingWhitespaceBetweenAttributes), this.state = j.BEFORE_ATTRIBUTE_NAME, this._stateBeforeAttributeName(e);
		}
	}
	_stateSelfClosingStartTag(e) {
		switch (e) {
			case a.GREATER_THAN_SIGN: {
				let e = this.currentToken;
				e.selfClosing = !0, this.state = j.DATA, this.emitCurrentTagToken();
				break;
			}
			case a.EOF:
				this._err(f.eofInTag), this._emitEOFToken();
				break;
			default: this._err(f.unexpectedSolidusInTag), this.state = j.BEFORE_ATTRIBUTE_NAME, this._stateBeforeAttributeName(e);
		}
	}
	_stateBogusComment(e) {
		let t = this.currentToken;
		switch (e) {
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentComment(t);
				break;
			case a.EOF:
				this.emitCurrentComment(t), this._emitEOFToken();
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.data += "�";
				break;
			default: t.data += String.fromCodePoint(e);
		}
	}
	_stateMarkupDeclarationOpen(e) {
		this._consumeSequenceIfMatch(o.DASH_DASH, !0) ? (this._createCommentToken(o.DASH_DASH.length + 1), this.state = j.COMMENT_START) : this._consumeSequenceIfMatch(o.DOCTYPE, !1) ? (this.currentLocation = this.getCurrentLocation(o.DOCTYPE.length + 1), this.state = j.DOCTYPE) : this._consumeSequenceIfMatch(o.CDATA_START, !0) ? this.inForeignNode ? this.state = j.CDATA_SECTION : (this._err(f.cdataInHtmlContent), this._createCommentToken(o.CDATA_START.length + 1), this.currentToken.data = "[CDATA[", this.state = j.BOGUS_COMMENT) : this._ensureHibernation() || (this._err(f.incorrectlyOpenedComment), this._createCommentToken(2), this.state = j.BOGUS_COMMENT, this._stateBogusComment(e));
	}
	_stateCommentStart(e) {
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.COMMENT_START_DASH;
				break;
			case a.GREATER_THAN_SIGN: {
				this._err(f.abruptClosingOfEmptyComment), this.state = j.DATA;
				let e = this.currentToken;
				this.emitCurrentComment(e);
				break;
			}
			default: this.state = j.COMMENT, this._stateComment(e);
		}
	}
	_stateCommentStartDash(e) {
		let t = this.currentToken;
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.COMMENT_END;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.abruptClosingOfEmptyComment), this.state = j.DATA, this.emitCurrentComment(t);
				break;
			case a.EOF:
				this._err(f.eofInComment), this.emitCurrentComment(t), this._emitEOFToken();
				break;
			default: t.data += "-", this.state = j.COMMENT, this._stateComment(e);
		}
	}
	_stateComment(e) {
		let t = this.currentToken;
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.COMMENT_END_DASH;
				break;
			case a.LESS_THAN_SIGN:
				t.data += "<", this.state = j.COMMENT_LESS_THAN_SIGN;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.data += "�";
				break;
			case a.EOF:
				this._err(f.eofInComment), this.emitCurrentComment(t), this._emitEOFToken();
				break;
			default: t.data += String.fromCodePoint(e);
		}
	}
	_stateCommentLessThanSign(e) {
		let t = this.currentToken;
		switch (e) {
			case a.EXCLAMATION_MARK:
				t.data += "!", this.state = j.COMMENT_LESS_THAN_SIGN_BANG;
				break;
			case a.LESS_THAN_SIGN:
				t.data += "<";
				break;
			default: this.state = j.COMMENT, this._stateComment(e);
		}
	}
	_stateCommentLessThanSignBang(e) {
		e === a.HYPHEN_MINUS ? this.state = j.COMMENT_LESS_THAN_SIGN_BANG_DASH : (this.state = j.COMMENT, this._stateComment(e));
	}
	_stateCommentLessThanSignBangDash(e) {
		e === a.HYPHEN_MINUS ? this.state = j.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH : (this.state = j.COMMENT_END_DASH, this._stateCommentEndDash(e));
	}
	_stateCommentLessThanSignBangDashDash(e) {
		e !== a.GREATER_THAN_SIGN && e !== a.EOF && this._err(f.nestedComment), this.state = j.COMMENT_END, this._stateCommentEnd(e);
	}
	_stateCommentEndDash(e) {
		let t = this.currentToken;
		switch (e) {
			case a.HYPHEN_MINUS:
				this.state = j.COMMENT_END;
				break;
			case a.EOF:
				this._err(f.eofInComment), this.emitCurrentComment(t), this._emitEOFToken();
				break;
			default: t.data += "-", this.state = j.COMMENT, this._stateComment(e);
		}
	}
	_stateCommentEnd(e) {
		let t = this.currentToken;
		switch (e) {
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentComment(t);
				break;
			case a.EXCLAMATION_MARK:
				this.state = j.COMMENT_END_BANG;
				break;
			case a.HYPHEN_MINUS:
				t.data += "-";
				break;
			case a.EOF:
				this._err(f.eofInComment), this.emitCurrentComment(t), this._emitEOFToken();
				break;
			default: t.data += "--", this.state = j.COMMENT, this._stateComment(e);
		}
	}
	_stateCommentEndBang(e) {
		let t = this.currentToken;
		switch (e) {
			case a.HYPHEN_MINUS:
				t.data += "--!", this.state = j.COMMENT_END_DASH;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.incorrectlyClosedComment), this.state = j.DATA, this.emitCurrentComment(t);
				break;
			case a.EOF:
				this._err(f.eofInComment), this.emitCurrentComment(t), this._emitEOFToken();
				break;
			default: t.data += "--!", this.state = j.COMMENT, this._stateComment(e);
		}
	}
	_stateDoctype(e) {
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this.state = j.BEFORE_DOCTYPE_NAME;
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.BEFORE_DOCTYPE_NAME, this._stateBeforeDoctypeName(e);
				break;
			case a.EOF: {
				this._err(f.eofInDoctype), this._createDoctypeToken(null);
				let e = this.currentToken;
				e.forceQuirks = !0, this.emitCurrentDoctype(e), this._emitEOFToken();
				break;
			}
			default: this._err(f.missingWhitespaceBeforeDoctypeName), this.state = j.BEFORE_DOCTYPE_NAME, this._stateBeforeDoctypeName(e);
		}
	}
	_stateBeforeDoctypeName(e) {
		if (N(e)) this._createDoctypeToken(String.fromCharCode(pe(e))), this.state = j.DOCTYPE_NAME;
		else switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), this._createDoctypeToken("�"), this.state = j.DOCTYPE_NAME;
				break;
			case a.GREATER_THAN_SIGN: {
				this._err(f.missingDoctypeName), this._createDoctypeToken(null);
				let e = this.currentToken;
				e.forceQuirks = !0, this.emitCurrentDoctype(e), this.state = j.DATA;
				break;
			}
			case a.EOF: {
				this._err(f.eofInDoctype), this._createDoctypeToken(null);
				let e = this.currentToken;
				e.forceQuirks = !0, this.emitCurrentDoctype(e), this._emitEOFToken();
				break;
			}
			default: this._createDoctypeToken(String.fromCodePoint(e)), this.state = j.DOCTYPE_NAME;
		}
	}
	_stateDoctypeName(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this.state = j.AFTER_DOCTYPE_NAME;
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.name += "�";
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: t.name += String.fromCodePoint(N(e) ? pe(e) : e);
		}
	}
	_stateAfterDoctypeName(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._consumeSequenceIfMatch(o.PUBLIC, !1) ? this.state = j.AFTER_DOCTYPE_PUBLIC_KEYWORD : this._consumeSequenceIfMatch(o.SYSTEM, !1) ? this.state = j.AFTER_DOCTYPE_SYSTEM_KEYWORD : this._ensureHibernation() || (this._err(f.invalidCharacterSequenceAfterDoctypeName), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e));
		}
	}
	_stateAfterDoctypePublicKeyword(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this.state = j.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;
				break;
			case a.QUOTATION_MARK:
				this._err(f.missingWhitespaceAfterDoctypePublicKeyword), t.publicId = "", this.state = j.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				this._err(f.missingWhitespaceAfterDoctypePublicKeyword), t.publicId = "", this.state = j.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.missingDoctypePublicIdentifier), t.forceQuirks = !0, this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.missingQuoteBeforeDoctypePublicIdentifier), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateBeforeDoctypePublicIdentifier(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.QUOTATION_MARK:
				t.publicId = "", this.state = j.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				t.publicId = "", this.state = j.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.missingDoctypePublicIdentifier), t.forceQuirks = !0, this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.missingQuoteBeforeDoctypePublicIdentifier), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateDoctypePublicIdentifierDoubleQuoted(e) {
		let t = this.currentToken;
		switch (e) {
			case a.QUOTATION_MARK:
				this.state = j.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.publicId += "�";
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.abruptDoctypePublicIdentifier), t.forceQuirks = !0, this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: t.publicId += String.fromCodePoint(e);
		}
	}
	_stateDoctypePublicIdentifierSingleQuoted(e) {
		let t = this.currentToken;
		switch (e) {
			case a.APOSTROPHE:
				this.state = j.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.publicId += "�";
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.abruptDoctypePublicIdentifier), t.forceQuirks = !0, this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: t.publicId += String.fromCodePoint(e);
		}
	}
	_stateAfterDoctypePublicIdentifier(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this.state = j.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;
				break;
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.QUOTATION_MARK:
				this._err(f.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers), t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				this._err(f.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers), t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.missingQuoteBeforeDoctypeSystemIdentifier), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateBetweenDoctypePublicAndSystemIdentifiers(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.GREATER_THAN_SIGN:
				this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.QUOTATION_MARK:
				t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.missingQuoteBeforeDoctypeSystemIdentifier), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateAfterDoctypeSystemKeyword(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED:
				this.state = j.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;
				break;
			case a.QUOTATION_MARK:
				this._err(f.missingWhitespaceAfterDoctypeSystemKeyword), t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				this._err(f.missingWhitespaceAfterDoctypeSystemKeyword), t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.missingDoctypeSystemIdentifier), t.forceQuirks = !0, this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.missingQuoteBeforeDoctypeSystemIdentifier), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateBeforeDoctypeSystemIdentifier(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.QUOTATION_MARK:
				t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case a.APOSTROPHE:
				t.systemId = "", this.state = j.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.missingDoctypeSystemIdentifier), t.forceQuirks = !0, this.state = j.DATA, this.emitCurrentDoctype(t);
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.missingQuoteBeforeDoctypeSystemIdentifier), t.forceQuirks = !0, this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateDoctypeSystemIdentifierDoubleQuoted(e) {
		let t = this.currentToken;
		switch (e) {
			case a.QUOTATION_MARK:
				this.state = j.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.systemId += "�";
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.abruptDoctypeSystemIdentifier), t.forceQuirks = !0, this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: t.systemId += String.fromCodePoint(e);
		}
	}
	_stateDoctypeSystemIdentifierSingleQuoted(e) {
		let t = this.currentToken;
		switch (e) {
			case a.APOSTROPHE:
				this.state = j.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter), t.systemId += "�";
				break;
			case a.GREATER_THAN_SIGN:
				this._err(f.abruptDoctypeSystemIdentifier), t.forceQuirks = !0, this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: t.systemId += String.fromCodePoint(e);
		}
	}
	_stateAfterDoctypeSystemIdentifier(e) {
		let t = this.currentToken;
		switch (e) {
			case a.SPACE:
			case a.LINE_FEED:
			case a.TABULATION:
			case a.FORM_FEED: break;
			case a.GREATER_THAN_SIGN:
				this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.EOF:
				this._err(f.eofInDoctype), t.forceQuirks = !0, this.emitCurrentDoctype(t), this._emitEOFToken();
				break;
			default: this._err(f.unexpectedCharacterAfterDoctypeSystemIdentifier), this.state = j.BOGUS_DOCTYPE, this._stateBogusDoctype(e);
		}
	}
	_stateBogusDoctype(e) {
		let t = this.currentToken;
		switch (e) {
			case a.GREATER_THAN_SIGN:
				this.emitCurrentDoctype(t), this.state = j.DATA;
				break;
			case a.NULL:
				this._err(f.unexpectedNullCharacter);
				break;
			case a.EOF: this.emitCurrentDoctype(t), this._emitEOFToken();
		}
	}
	_stateCdataSection(e) {
		switch (e) {
			case a.RIGHT_SQUARE_BRACKET:
				this.state = j.CDATA_SECTION_BRACKET;
				break;
			case a.EOF:
				this._err(f.eofInCdata), this._emitEOFToken();
				break;
			default: this._emitCodePoint(e);
		}
	}
	_stateCdataSectionBracket(e) {
		e === a.RIGHT_SQUARE_BRACKET ? this.state = j.CDATA_SECTION_END : (this._emitChars("]"), this.state = j.CDATA_SECTION, this._stateCdataSection(e));
	}
	_stateCdataSectionEnd(e) {
		switch (e) {
			case a.GREATER_THAN_SIGN:
				this.state = j.DATA;
				break;
			case a.RIGHT_SQUARE_BRACKET:
				this._emitChars("]");
				break;
			default: this._emitChars("]]"), this.state = j.CDATA_SECTION, this._stateCdataSection(e);
		}
	}
	_stateCharacterReference() {
		let e = this.entityDecoder.write(this.preprocessor.html, this.preprocessor.pos);
		if (e < 0) {
			if (this.preprocessor.lastChunkWritten) e = this.entityDecoder.end();
			else {
				this.active = !1, this.preprocessor.pos = this.preprocessor.html.length - 1, this.consumedAfterSnapshot = 0, this.preprocessor.endOfChunkHit = !0;
				return;
			}
		}
		e === 0 ? (this.preprocessor.pos = this.entityStartPos, this._flushCodePointConsumedAsCharacterReference(a.AMPERSAND), this.state = !this._isCharacterReferenceInAttribute() && fe(this.preprocessor.peek(1)) ? j.AMBIGUOUS_AMPERSAND : this.returnState) : this.state = this.returnState;
	}
	_stateAmbiguousAmpersand(e) {
		fe(e) ? this._flushCodePointConsumedAsCharacterReference(e) : (e === a.SEMICOLON && this._err(f.unknownNamedCharacterReference), this.state = this.returnState, this._callState(e));
	}
}, ve = /* @__PURE__ */ new Set([
	k.DD,
	k.DT,
	k.LI,
	k.OPTGROUP,
	k.OPTION,
	k.P,
	k.RB,
	k.RP,
	k.RT,
	k.RTC
]), ye = /* @__PURE__ */ new Set([
	...ve,
	k.CAPTION,
	k.COLGROUP,
	k.TBODY,
	k.TD,
	k.TFOOT,
	k.TH,
	k.THEAD,
	k.TR
]), be = /* @__PURE__ */ new Set([
	k.APPLET,
	k.CAPTION,
	k.HTML,
	k.MARQUEE,
	k.OBJECT,
	k.TABLE,
	k.TD,
	k.TEMPLATE,
	k.TH
]), xe = /* @__PURE__ */ new Set([
	...be,
	k.OL,
	k.UL
]), Se = /* @__PURE__ */ new Set([...be, k.BUTTON]), Ce = /* @__PURE__ */ new Set([
	k.ANNOTATION_XML,
	k.MI,
	k.MN,
	k.MO,
	k.MS,
	k.MTEXT
]), we = /* @__PURE__ */ new Set([
	k.DESC,
	k.FOREIGN_OBJECT,
	k.TITLE
]), Te = /* @__PURE__ */ new Set([
	k.TR,
	k.TEMPLATE,
	k.HTML
]), Ee = /* @__PURE__ */ new Set([
	k.TBODY,
	k.TFOOT,
	k.THEAD,
	k.TEMPLATE,
	k.HTML
]), De = /* @__PURE__ */ new Set([
	k.TABLE,
	k.TEMPLATE,
	k.HTML
]), Oe = /* @__PURE__ */ new Set([k.TD, k.TH]), ke = class {
	get currentTmplContentOrNode() {
		return this._isInTemplate() ? this.treeAdapter.getTemplateContent(this.current) : this.current;
	}
	constructor(e, t, n) {
		this.treeAdapter = t, this.handler = n, this.items = [], this.tagIDs = [], this.stackTop = -1, this.tmplCount = 0, this.currentTagId = k.UNKNOWN, this.current = e;
	}
	_indexOf(e) {
		return this.items.lastIndexOf(e, this.stackTop);
	}
	_isInTemplate() {
		return this.currentTagId === k.TEMPLATE && this.treeAdapter.getNamespaceURI(this.current) === T.HTML;
	}
	_updateCurrentElement() {
		this.current = this.items[this.stackTop], this.currentTagId = this.tagIDs[this.stackTop];
	}
	push(e, t) {
		this.stackTop++, this.items[this.stackTop] = e, this.current = e, this.tagIDs[this.stackTop] = t, this.currentTagId = t, this._isInTemplate() && this.tmplCount++, this.handler.onItemPush(e, t, !0);
	}
	pop() {
		let e = this.current;
		this.tmplCount > 0 && this._isInTemplate() && this.tmplCount--, this.stackTop--, this._updateCurrentElement(), this.handler.onItemPop(e, !0);
	}
	replace(e, t) {
		let n = this._indexOf(e);
		this.items[n] = t, n === this.stackTop && (this.current = t);
	}
	insertAfter(e, t, n) {
		let r = this._indexOf(e) + 1;
		this.items.splice(r, 0, t), this.tagIDs.splice(r, 0, n), this.stackTop++, r === this.stackTop && this._updateCurrentElement(), this.current && this.currentTagId !== void 0 && this.handler.onItemPush(this.current, this.currentTagId, r === this.stackTop);
	}
	popUntilTagNamePopped(e) {
		let t = this.stackTop + 1;
		do
			t = this.tagIDs.lastIndexOf(e, t - 1);
		while (t > 0 && this.treeAdapter.getNamespaceURI(this.items[t]) !== T.HTML);
		this.shortenToLength(Math.max(t, 0));
	}
	shortenToLength(e) {
		for (; this.stackTop >= e;) {
			let t = this.current;
			this.tmplCount > 0 && this._isInTemplate() && --this.tmplCount, this.stackTop--, this._updateCurrentElement(), this.handler.onItemPop(t, this.stackTop < e);
		}
	}
	popUntilElementPopped(e) {
		let t = this._indexOf(e);
		this.shortenToLength(Math.max(t, 0));
	}
	popUntilPopped(e, t) {
		let n = this._indexOfTagNames(e, t);
		this.shortenToLength(Math.max(n, 0));
	}
	popUntilNumberedHeaderPopped() {
		this.popUntilPopped(le, T.HTML);
	}
	popUntilTableCellPopped() {
		this.popUntilPopped(Oe, T.HTML);
	}
	popAllUpToHtmlElement() {
		this.tmplCount = 0, this.shortenToLength(1);
	}
	_indexOfTagNames(e, t) {
		for (let n = this.stackTop; n >= 0; n--) if (e.has(this.tagIDs[n]) && this.treeAdapter.getNamespaceURI(this.items[n]) === t) return n;
		return -1;
	}
	clearBackTo(e, t) {
		let n = this._indexOfTagNames(e, t);
		this.shortenToLength(n + 1);
	}
	clearBackToTableContext() {
		this.clearBackTo(De, T.HTML);
	}
	clearBackToTableBodyContext() {
		this.clearBackTo(Ee, T.HTML);
	}
	clearBackToTableRowContext() {
		this.clearBackTo(Te, T.HTML);
	}
	remove(e) {
		let t = this._indexOf(e);
		t >= 0 && (t === this.stackTop ? this.pop() : (this.items.splice(t, 1), this.tagIDs.splice(t, 1), this.stackTop--, this._updateCurrentElement(), this.handler.onItemPop(e, !1)));
	}
	tryPeekProperlyNestedBodyElement() {
		return this.stackTop >= 1 && this.tagIDs[1] === k.BODY ? this.items[1] : null;
	}
	contains(e) {
		return this._indexOf(e) > -1;
	}
	getCommonAncestor(e) {
		let t = this._indexOf(e) - 1;
		return t >= 0 ? this.items[t] : null;
	}
	isRootHtmlElementCurrent() {
		return this.stackTop === 0 && this.tagIDs[0] === k.HTML;
	}
	hasInDynamicScope(e, t) {
		for (let n = this.stackTop; n >= 0; n--) {
			let r = this.tagIDs[n];
			switch (this.treeAdapter.getNamespaceURI(this.items[n])) {
				case T.HTML:
					if (r === e) return !0;
					if (t.has(r)) return !1;
					break;
				case T.SVG:
					if (we.has(r)) return !1;
					break;
				case T.MATHML: if (Ce.has(r)) return !1;
			}
		}
		return !0;
	}
	hasInScope(e) {
		return this.hasInDynamicScope(e, be);
	}
	hasInListItemScope(e) {
		return this.hasInDynamicScope(e, xe);
	}
	hasInButtonScope(e) {
		return this.hasInDynamicScope(e, Se);
	}
	hasNumberedHeaderInScope() {
		for (let e = this.stackTop; e >= 0; e--) {
			let t = this.tagIDs[e];
			switch (this.treeAdapter.getNamespaceURI(this.items[e])) {
				case T.HTML:
					if (le.has(t)) return !0;
					if (be.has(t)) return !1;
					break;
				case T.SVG:
					if (we.has(t)) return !1;
					break;
				case T.MATHML: if (Ce.has(t)) return !1;
			}
		}
		return !0;
	}
	hasInTableScope(e) {
		for (let t = this.stackTop; t >= 0; t--) if (this.treeAdapter.getNamespaceURI(this.items[t]) === T.HTML) switch (this.tagIDs[t]) {
			case e: return !0;
			case k.TABLE:
			case k.HTML: return !1;
		}
		return !0;
	}
	hasTableBodyContextInTableScope() {
		for (let e = this.stackTop; e >= 0; e--) if (this.treeAdapter.getNamespaceURI(this.items[e]) === T.HTML) switch (this.tagIDs[e]) {
			case k.TBODY:
			case k.THEAD:
			case k.TFOOT: return !0;
			case k.TABLE:
			case k.HTML: return !1;
		}
		return !0;
	}
	hasInSelectScope(e) {
		for (let t = this.stackTop; t >= 0; t--) if (this.treeAdapter.getNamespaceURI(this.items[t]) === T.HTML) switch (this.tagIDs[t]) {
			case e: return !0;
			case k.OPTION:
			case k.OPTGROUP: break;
			default: return !1;
		}
		return !0;
	}
	generateImpliedEndTags() {
		for (; this.currentTagId !== void 0 && ve.has(this.currentTagId);) this.pop();
	}
	generateImpliedEndTagsThoroughly() {
		for (; this.currentTagId !== void 0 && ye.has(this.currentTagId);) this.pop();
	}
	generateImpliedEndTagsWithExclusion(e) {
		for (; this.currentTagId !== void 0 && this.currentTagId !== e && ye.has(this.currentTagId);) this.pop();
	}
}, Ae = 3, F;
(function(e) {
	e[e.Marker = 0] = "Marker", e[e.Element = 1] = "Element";
})(F ||= {});
var je = { type: F.Marker }, Me = class {
	constructor(e) {
		this.treeAdapter = e, this.entries = [], this.bookmark = null;
	}
	_getNoahArkConditionCandidates(e, t) {
		let n = [], r = t.length, i = this.treeAdapter.getTagName(e), a = this.treeAdapter.getNamespaceURI(e);
		for (let e = 0; e < this.entries.length; e++) {
			let t = this.entries[e];
			if (t.type === F.Marker) break;
			let { element: o } = t;
			if (this.treeAdapter.getTagName(o) === i && this.treeAdapter.getNamespaceURI(o) === a) {
				let t = this.treeAdapter.getAttrList(o);
				t.length === r && n.push({
					idx: e,
					attrs: t
				});
			}
		}
		return n;
	}
	_ensureNoahArkCondition(e) {
		if (this.entries.length < Ae) return;
		let t = this.treeAdapter.getAttrList(e), n = this._getNoahArkConditionCandidates(e, t);
		if (n.length < Ae) return;
		let r = new Map(t.map((e) => [e.name, e.value])), i = 0;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			t.attrs.every((e) => r.get(e.name) === e.value) && (i += 1, i >= Ae && this.entries.splice(t.idx, 1));
		}
	}
	insertMarker() {
		this.entries.unshift(je);
	}
	pushElement(e, t) {
		this._ensureNoahArkCondition(e), this.entries.unshift({
			type: F.Element,
			element: e,
			token: t
		});
	}
	insertElementAfterBookmark(e, t) {
		let n = this.entries.indexOf(this.bookmark);
		this.entries.splice(n, 0, {
			type: F.Element,
			element: e,
			token: t
		});
	}
	removeEntry(e) {
		let t = this.entries.indexOf(e);
		t !== -1 && this.entries.splice(t, 1);
	}
	clearToLastMarker() {
		let e = this.entries.indexOf(je);
		e === -1 ? this.entries.length = 0 : this.entries.splice(0, e + 1);
	}
	getElementEntryInScopeWithTagName(e) {
		let t = this.entries.find((t) => t.type === F.Marker || this.treeAdapter.getTagName(t.element) === e);
		return t && t.type === F.Element ? t : null;
	}
	getElementEntry(e) {
		return this.entries.find((t) => t.type === F.Element && t.element === e);
	}
}, I = {
	createDocument() {
		return {
			nodeName: "#document",
			mode: D.NO_QUIRKS,
			childNodes: []
		};
	},
	createDocumentFragment() {
		return {
			nodeName: "#document-fragment",
			childNodes: []
		};
	},
	createElement(e, t, n) {
		return {
			nodeName: e,
			tagName: e,
			attrs: n,
			namespaceURI: t,
			childNodes: [],
			parentNode: null
		};
	},
	createCommentNode(e) {
		return {
			nodeName: "#comment",
			data: e,
			parentNode: null
		};
	},
	createTextNode(e) {
		return {
			nodeName: "#text",
			value: e,
			parentNode: null
		};
	},
	appendChild(e, t) {
		e.childNodes.push(t), t.parentNode = e;
	},
	insertBefore(e, t, n) {
		let r = e.childNodes.indexOf(n);
		e.childNodes.splice(r, 0, t), t.parentNode = e;
	},
	setTemplateContent(e, t) {
		e.content = t;
	},
	getTemplateContent(e) {
		return e.content;
	},
	setDocumentType(e, t, n, r) {
		let i = e.childNodes.find((e) => e.nodeName === "#documentType");
		if (i) i.name = t, i.publicId = n, i.systemId = r;
		else {
			let i = {
				nodeName: "#documentType",
				name: t,
				publicId: n,
				systemId: r,
				parentNode: null
			};
			I.appendChild(e, i);
		}
	},
	setDocumentMode(e, t) {
		e.mode = t;
	},
	getDocumentMode(e) {
		return e.mode;
	},
	detachNode(e) {
		if (e.parentNode) {
			let t = e.parentNode.childNodes.indexOf(e);
			e.parentNode.childNodes.splice(t, 1), e.parentNode = null;
		}
	},
	insertText(e, t) {
		if (e.childNodes.length > 0) {
			let n = e.childNodes[e.childNodes.length - 1];
			if (I.isTextNode(n)) {
				n.value += t;
				return;
			}
		}
		I.appendChild(e, I.createTextNode(t));
	},
	insertTextBefore(e, t, n) {
		let r = e.childNodes[e.childNodes.indexOf(n) - 1];
		r && I.isTextNode(r) ? r.value += t : I.insertBefore(e, I.createTextNode(t), n);
	},
	adoptAttributes(e, t) {
		let n = new Set(e.attrs.map((e) => e.name));
		for (let r = 0; r < t.length; r++) n.has(t[r].name) || e.attrs.push(t[r]);
	},
	getFirstChild(e) {
		return e.childNodes[0];
	},
	getChildNodes(e) {
		return e.childNodes;
	},
	getParentNode(e) {
		return e.parentNode;
	},
	getAttrList(e) {
		return e.attrs;
	},
	getTagName(e) {
		return e.tagName;
	},
	getNamespaceURI(e) {
		return e.namespaceURI;
	},
	getTextNodeContent(e) {
		return e.value;
	},
	getCommentNodeContent(e) {
		return e.data;
	},
	getDocumentTypeNodeName(e) {
		return e.name;
	},
	getDocumentTypeNodePublicId(e) {
		return e.publicId;
	},
	getDocumentTypeNodeSystemId(e) {
		return e.systemId;
	},
	isTextNode(e) {
		return e.nodeName === "#text";
	},
	isCommentNode(e) {
		return e.nodeName === "#comment";
	},
	isDocumentTypeNode(e) {
		return e.nodeName === "#documentType";
	},
	isElementNode(e) {
		return Object.prototype.hasOwnProperty.call(e, "tagName");
	},
	setNodeSourceCodeLocation(e, t) {
		e.sourceCodeLocation = t;
	},
	getNodeSourceCodeLocation(e) {
		return e.sourceCodeLocation;
	},
	updateNodeSourceCodeLocation(e, t) {
		e.sourceCodeLocation = {
			...e.sourceCodeLocation,
			...t
		};
	}
}, Ne = "html", Pe = "about:legacy-compat", Fe = "http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd", Ie = /* @__PURE__ */ "+//silmaril//dtd html pro v0r11 19970101//,-//as//dtd html 3.0 aswedit + extensions//,-//advasoft ltd//dtd html 3.0 aswedit + extensions//,-//ietf//dtd html 2.0 level 1//,-//ietf//dtd html 2.0 level 2//,-//ietf//dtd html 2.0 strict level 1//,-//ietf//dtd html 2.0 strict level 2//,-//ietf//dtd html 2.0 strict//,-//ietf//dtd html 2.0//,-//ietf//dtd html 2.1e//,-//ietf//dtd html 3.0//,-//ietf//dtd html 3.2 final//,-//ietf//dtd html 3.2//,-//ietf//dtd html 3//,-//ietf//dtd html level 0//,-//ietf//dtd html level 1//,-//ietf//dtd html level 2//,-//ietf//dtd html level 3//,-//ietf//dtd html strict level 0//,-//ietf//dtd html strict level 1//,-//ietf//dtd html strict level 2//,-//ietf//dtd html strict level 3//,-//ietf//dtd html strict//,-//ietf//dtd html//,-//metrius//dtd metrius presentational//,-//microsoft//dtd internet explorer 2.0 html strict//,-//microsoft//dtd internet explorer 2.0 html//,-//microsoft//dtd internet explorer 2.0 tables//,-//microsoft//dtd internet explorer 3.0 html strict//,-//microsoft//dtd internet explorer 3.0 html//,-//microsoft//dtd internet explorer 3.0 tables//,-//netscape comm. corp.//dtd html//,-//netscape comm. corp.//dtd strict html//,-//o'reilly and associates//dtd html 2.0//,-//o'reilly and associates//dtd html extended 1.0//,-//o'reilly and associates//dtd html extended relaxed 1.0//,-//sq//dtd html 2.0 hotmetal + extensions//,-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//,-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//,-//spyglass//dtd html 2.0 extended//,-//sun microsystems corp.//dtd hotjava html//,-//sun microsystems corp.//dtd hotjava strict html//,-//w3c//dtd html 3 1995-03-24//,-//w3c//dtd html 3.2 draft//,-//w3c//dtd html 3.2 final//,-//w3c//dtd html 3.2//,-//w3c//dtd html 3.2s draft//,-//w3c//dtd html 4.0 frameset//,-//w3c//dtd html 4.0 transitional//,-//w3c//dtd html experimental 19960712//,-//w3c//dtd html experimental 970421//,-//w3c//dtd w3 html//,-//w3o//dtd w3 html 3.0//,-//webtechs//dtd mozilla html 2.0//,-//webtechs//dtd mozilla html//".split(","), Le = [
	...Ie,
	"-//w3c//dtd html 4.01 frameset//",
	"-//w3c//dtd html 4.01 transitional//"
], Re = /* @__PURE__ */ new Set([
	"-//w3o//dtd w3 html strict 3.0//en//",
	"-/w3c/dtd html 4.0 transitional/en",
	"html"
]), ze = ["-//w3c//dtd xhtml 1.0 frameset//", "-//w3c//dtd xhtml 1.0 transitional//"], Be = [
	...ze,
	"-//w3c//dtd html 4.01 frameset//",
	"-//w3c//dtd html 4.01 transitional//"
];
function Ve(e, t) {
	return t.some((t) => e.startsWith(t));
}
function He(e) {
	return e.name === Ne && e.publicId === null && (e.systemId === null || e.systemId === Pe);
}
function Ue(e) {
	if (e.name !== Ne) return D.QUIRKS;
	let { systemId: t } = e;
	if (t && t.toLowerCase() === Fe) return D.QUIRKS;
	let { publicId: n } = e;
	if (n !== null) {
		if (n = n.toLowerCase(), Re.has(n)) return D.QUIRKS;
		let e = t === null ? Le : Ie;
		if (Ve(n, e)) return D.QUIRKS;
		if (e = t === null ? ze : Be, Ve(n, e)) return D.LIMITED_QUIRKS;
	}
	return D.NO_QUIRKS;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/common/foreign-content.js
var We = {
	TEXT_HTML: "text/html",
	APPLICATION_XML: "application/xhtml+xml"
}, Ge = "definitionurl", Ke = "definitionURL", qe = new Map((/* @__PURE__ */ "attributeName.attributeType.baseFrequency.baseProfile.calcMode.clipPathUnits.diffuseConstant.edgeMode.filterUnits.glyphRef.gradientTransform.gradientUnits.kernelMatrix.kernelUnitLength.keyPoints.keySplines.keyTimes.lengthAdjust.limitingConeAngle.markerHeight.markerUnits.markerWidth.maskContentUnits.maskUnits.numOctaves.pathLength.patternContentUnits.patternTransform.patternUnits.pointsAtX.pointsAtY.pointsAtZ.preserveAlpha.preserveAspectRatio.primitiveUnits.refX.refY.repeatCount.repeatDur.requiredExtensions.requiredFeatures.specularConstant.specularExponent.spreadMethod.startOffset.stdDeviation.stitchTiles.surfaceScale.systemLanguage.tableValues.targetX.targetY.textLength.viewBox.viewTarget.xChannelSelector.yChannelSelector.zoomAndPan".split(".")).map((e) => [e.toLowerCase(), e])), Je = /* @__PURE__ */ new Map([
	["xlink:actuate", {
		prefix: "xlink",
		name: "actuate",
		namespace: T.XLINK
	}],
	["xlink:arcrole", {
		prefix: "xlink",
		name: "arcrole",
		namespace: T.XLINK
	}],
	["xlink:href", {
		prefix: "xlink",
		name: "href",
		namespace: T.XLINK
	}],
	["xlink:role", {
		prefix: "xlink",
		name: "role",
		namespace: T.XLINK
	}],
	["xlink:show", {
		prefix: "xlink",
		name: "show",
		namespace: T.XLINK
	}],
	["xlink:title", {
		prefix: "xlink",
		name: "title",
		namespace: T.XLINK
	}],
	["xlink:type", {
		prefix: "xlink",
		name: "type",
		namespace: T.XLINK
	}],
	["xml:lang", {
		prefix: "xml",
		name: "lang",
		namespace: T.XML
	}],
	["xml:space", {
		prefix: "xml",
		name: "space",
		namespace: T.XML
	}],
	["xmlns", {
		prefix: "",
		name: "xmlns",
		namespace: T.XMLNS
	}],
	["xmlns:xlink", {
		prefix: "xmlns",
		name: "xlink",
		namespace: T.XMLNS
	}]
]), Ye = new Map((/* @__PURE__ */ "altGlyph.altGlyphDef.altGlyphItem.animateColor.animateMotion.animateTransform.clipPath.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.foreignObject.glyphRef.linearGradient.radialGradient.textPath".split(".")).map((e) => [e.toLowerCase(), e])), Xe = /* @__PURE__ */ new Set([
	k.B,
	k.BIG,
	k.BLOCKQUOTE,
	k.BODY,
	k.BR,
	k.CENTER,
	k.CODE,
	k.DD,
	k.DIV,
	k.DL,
	k.DT,
	k.EM,
	k.EMBED,
	k.H1,
	k.H2,
	k.H3,
	k.H4,
	k.H5,
	k.H6,
	k.HEAD,
	k.HR,
	k.I,
	k.IMG,
	k.LI,
	k.LISTING,
	k.MENU,
	k.META,
	k.NOBR,
	k.OL,
	k.P,
	k.PRE,
	k.RUBY,
	k.S,
	k.SMALL,
	k.SPAN,
	k.STRONG,
	k.STRIKE,
	k.SUB,
	k.SUP,
	k.TABLE,
	k.TT,
	k.U,
	k.UL,
	k.VAR
]);
function Ze(e) {
	let t = e.tagID;
	return t === k.FONT && e.attrs.some(({ name: e }) => e === E.COLOR || e === E.SIZE || e === E.FACE) || Xe.has(t);
}
function Qe(e) {
	for (let t = 0; t < e.attrs.length; t++) if (e.attrs[t].name === Ge) {
		e.attrs[t].name = Ke;
		break;
	}
}
function $e(e) {
	for (let t = 0; t < e.attrs.length; t++) {
		let n = qe.get(e.attrs[t].name);
		n != null && (e.attrs[t].name = n);
	}
}
function et(e) {
	for (let t = 0; t < e.attrs.length; t++) {
		let n = Je.get(e.attrs[t].name);
		n && (e.attrs[t].prefix = n.prefix, e.attrs[t].name = n.name, e.attrs[t].namespace = n.namespace);
	}
}
function tt(e) {
	let t = Ye.get(e.tagName);
	t != null && (e.tagName = t, e.tagID = se(e.tagName));
}
function nt(e, t) {
	return t === T.MATHML && (e === k.MI || e === k.MO || e === k.MN || e === k.MS || e === k.MTEXT);
}
function rt(e, t, n) {
	if (t === T.MATHML && e === k.ANNOTATION_XML) {
		for (let e = 0; e < n.length; e++) if (n[e].name === E.ENCODING) {
			let t = n[e].value.toLowerCase();
			return t === We.TEXT_HTML || t === We.APPLICATION_XML;
		}
	}
	return t === T.SVG && (e === k.FOREIGN_OBJECT || e === k.DESC || e === k.TITLE);
}
function it(e, t, n, r) {
	return (!r || r === T.HTML) && rt(e, t, n) || (!r || r === T.MATHML) && nt(e, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/parser/index.js
var at = "hidden", ot = 8, st = 3, L;
(function(e) {
	e[e.INITIAL = 0] = "INITIAL", e[e.BEFORE_HTML = 1] = "BEFORE_HTML", e[e.BEFORE_HEAD = 2] = "BEFORE_HEAD", e[e.IN_HEAD = 3] = "IN_HEAD", e[e.IN_HEAD_NO_SCRIPT = 4] = "IN_HEAD_NO_SCRIPT", e[e.AFTER_HEAD = 5] = "AFTER_HEAD", e[e.IN_BODY = 6] = "IN_BODY", e[e.TEXT = 7] = "TEXT", e[e.IN_TABLE = 8] = "IN_TABLE", e[e.IN_TABLE_TEXT = 9] = "IN_TABLE_TEXT", e[e.IN_CAPTION = 10] = "IN_CAPTION", e[e.IN_COLUMN_GROUP = 11] = "IN_COLUMN_GROUP", e[e.IN_TABLE_BODY = 12] = "IN_TABLE_BODY", e[e.IN_ROW = 13] = "IN_ROW", e[e.IN_CELL = 14] = "IN_CELL", e[e.IN_SELECT = 15] = "IN_SELECT", e[e.IN_SELECT_IN_TABLE = 16] = "IN_SELECT_IN_TABLE", e[e.IN_TEMPLATE = 17] = "IN_TEMPLATE", e[e.AFTER_BODY = 18] = "AFTER_BODY", e[e.IN_FRAMESET = 19] = "IN_FRAMESET", e[e.AFTER_FRAMESET = 20] = "AFTER_FRAMESET", e[e.AFTER_AFTER_BODY = 21] = "AFTER_AFTER_BODY", e[e.AFTER_AFTER_FRAMESET = 22] = "AFTER_AFTER_FRAMESET";
})(L ||= {});
var ct = {
	startLine: -1,
	startCol: -1,
	startOffset: -1,
	endLine: -1,
	endCol: -1,
	endOffset: -1
}, lt = /* @__PURE__ */ new Set([
	k.TABLE,
	k.TBODY,
	k.TFOOT,
	k.THEAD,
	k.TR
]), ut = {
	scriptingEnabled: !0,
	sourceCodeLocationInfo: !1,
	treeAdapter: I,
	onParseError: null
}, dt = class {
	constructor(e, t, n = null, r = null) {
		this.fragmentContext = n, this.scriptHandler = r, this.currentToken = null, this.stopped = !1, this.insertionMode = L.INITIAL, this.originalInsertionMode = L.INITIAL, this.headElement = null, this.formElement = null, this.currentNotInHTML = !1, this.tmplInsertionModeStack = [], this.pendingCharacterTokens = [], this.hasNonWhitespacePendingCharacterToken = !1, this.framesetOk = !0, this.skipNextNewLine = !1, this.fosterParentingEnabled = !1, this.options = {
			...ut,
			...e
		}, this.treeAdapter = this.options.treeAdapter, this.onParseError = this.options.onParseError, this.onParseError && (this.options.sourceCodeLocationInfo = !0), this.document = t ?? this.treeAdapter.createDocument(), this.tokenizer = new _e(this.options, this), this.activeFormattingElements = new Me(this.treeAdapter), this.fragmentContextID = n ? se(this.treeAdapter.getTagName(n)) : k.UNKNOWN, this._setContextModes(n ?? this.document, this.fragmentContextID), this.openElements = new ke(this.document, this.treeAdapter, this);
	}
	static parse(e, t) {
		let n = new this(t);
		return n.tokenizer.write(e, !0), n.document;
	}
	static getFragmentParser(e, t) {
		let n = {
			...ut,
			...t
		};
		e ??= n.treeAdapter.createElement(O.TEMPLATE, T.HTML, []);
		let r = n.treeAdapter.createElement("documentmock", T.HTML, []), i = new this(n, r, e);
		return i.fragmentContextID === k.TEMPLATE && i.tmplInsertionModeStack.unshift(L.IN_TEMPLATE), i._initTokenizerForFragmentParsing(), i._insertFakeRootElement(), i._resetInsertionMode(), i._findFormInFragmentContext(), i;
	}
	getFragment() {
		let e = this.treeAdapter.getFirstChild(this.document), t = this.treeAdapter.createDocumentFragment();
		return this._adoptNodes(e, t), t;
	}
	_err(e, t, n) {
		if (!this.onParseError) return;
		let r = e.location ?? ct, i = {
			code: t,
			startLine: r.startLine,
			startCol: r.startCol,
			startOffset: r.startOffset,
			endLine: n ? r.startLine : r.endLine,
			endCol: n ? r.startCol : r.endCol,
			endOffset: n ? r.startOffset : r.endOffset
		};
		this.onParseError(i);
	}
	onItemPush(e, t, n) {
		var r, i;
		(i = (r = this.treeAdapter).onItemPush) == null || i.call(r, e), n && this.openElements.stackTop > 0 && this._setContextModes(e, t);
	}
	onItemPop(e, t) {
		var n, r;
		if (this.options.sourceCodeLocationInfo && this._setEndLocation(e, this.currentToken), (r = (n = this.treeAdapter).onItemPop) == null || r.call(n, e, this.openElements.current), t) {
			let e, t;
			this.openElements.stackTop === 0 && this.fragmentContext ? (e = this.fragmentContext, t = this.fragmentContextID) : {current: e, currentTagId: t} = this.openElements, this._setContextModes(e, t);
		}
	}
	_setContextModes(e, t) {
		let n = e === this.document || e && this.treeAdapter.getNamespaceURI(e) === T.HTML;
		this.currentNotInHTML = !n, this.tokenizer.inForeignNode = !n && e !== void 0 && t !== void 0 && !this._isIntegrationPoint(t, e);
	}
	_switchToTextParsing(e, t) {
		this._insertElement(e, T.HTML), this.tokenizer.state = t, this.originalInsertionMode = this.insertionMode, this.insertionMode = L.TEXT;
	}
	switchToPlaintextParsing() {
		this.insertionMode = L.TEXT, this.originalInsertionMode = L.IN_BODY, this.tokenizer.state = M.PLAINTEXT;
	}
	_getAdjustedCurrentElement() {
		return this.openElements.stackTop === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.current;
	}
	_findFormInFragmentContext() {
		let e = this.fragmentContext;
		for (; e;) {
			if (this.treeAdapter.getTagName(e) === O.FORM) {
				this.formElement = e;
				break;
			}
			e = this.treeAdapter.getParentNode(e);
		}
	}
	_initTokenizerForFragmentParsing() {
		if (this.fragmentContext && this.treeAdapter.getNamespaceURI(this.fragmentContext) === T.HTML) switch (this.fragmentContextID) {
			case k.TITLE:
			case k.TEXTAREA:
				this.tokenizer.state = M.RCDATA;
				break;
			case k.STYLE:
			case k.XMP:
			case k.IFRAME:
			case k.NOEMBED:
			case k.NOFRAMES:
			case k.NOSCRIPT:
				this.tokenizer.state = M.RAWTEXT;
				break;
			case k.SCRIPT:
				this.tokenizer.state = M.SCRIPT_DATA;
				break;
			case k.PLAINTEXT: this.tokenizer.state = M.PLAINTEXT;
		}
	}
	_setDocumentType(e) {
		let t = e.name || "", n = e.publicId || "", r = e.systemId || "";
		if (this.treeAdapter.setDocumentType(this.document, t, n, r), e.location) {
			let t = this.treeAdapter.getChildNodes(this.document).find((e) => this.treeAdapter.isDocumentTypeNode(e));
			t && this.treeAdapter.setNodeSourceCodeLocation(t, e.location);
		}
	}
	_attachElementToTree(e, t) {
		if (this.options.sourceCodeLocationInfo) {
			let n = t && {
				...t,
				startTag: t
			};
			this.treeAdapter.setNodeSourceCodeLocation(e, n);
		}
		if (this._shouldFosterParentOnInsertion()) this._fosterParentElement(e);
		else {
			let t = this.openElements.currentTmplContentOrNode;
			this.treeAdapter.appendChild(t ?? this.document, e);
		}
	}
	_appendElement(e, t) {
		let n = this.treeAdapter.createElement(e.tagName, t, e.attrs);
		this._attachElementToTree(n, e.location);
	}
	_insertElement(e, t) {
		let n = this.treeAdapter.createElement(e.tagName, t, e.attrs);
		this._attachElementToTree(n, e.location), this.openElements.push(n, e.tagID);
	}
	_insertFakeElement(e, t) {
		let n = this.treeAdapter.createElement(e, T.HTML, []);
		this._attachElementToTree(n, null), this.openElements.push(n, t);
	}
	_insertTemplate(e) {
		let t = this.treeAdapter.createElement(e.tagName, T.HTML, e.attrs), n = this.treeAdapter.createDocumentFragment();
		this.treeAdapter.setTemplateContent(t, n), this._attachElementToTree(t, e.location), this.openElements.push(t, e.tagID), this.options.sourceCodeLocationInfo && this.treeAdapter.setNodeSourceCodeLocation(n, null);
	}
	_insertFakeRootElement() {
		let e = this.treeAdapter.createElement(O.HTML, T.HTML, []);
		this.options.sourceCodeLocationInfo && this.treeAdapter.setNodeSourceCodeLocation(e, null), this.treeAdapter.appendChild(this.openElements.current, e), this.openElements.push(e, k.HTML);
	}
	_appendCommentNode(e, t) {
		let n = this.treeAdapter.createCommentNode(e.data);
		this.treeAdapter.appendChild(t, n), this.options.sourceCodeLocationInfo && this.treeAdapter.setNodeSourceCodeLocation(n, e.location);
	}
	_insertCharacters(e) {
		let t, n;
		if (this._shouldFosterParentOnInsertion() ? ({parent: t, beforeElement: n} = this._findFosterParentingLocation(), n ? this.treeAdapter.insertTextBefore(t, e.chars, n) : this.treeAdapter.insertText(t, e.chars)) : (t = this.openElements.currentTmplContentOrNode, this.treeAdapter.insertText(t, e.chars)), !e.location) return;
		let r = this.treeAdapter.getChildNodes(t), i = r[(n ? r.lastIndexOf(n) : r.length) - 1];
		if (this.treeAdapter.getNodeSourceCodeLocation(i)) {
			let { endLine: t, endCol: n, endOffset: r } = e.location;
			this.treeAdapter.updateNodeSourceCodeLocation(i, {
				endLine: t,
				endCol: n,
				endOffset: r
			});
		} else this.options.sourceCodeLocationInfo && this.treeAdapter.setNodeSourceCodeLocation(i, e.location);
	}
	_adoptNodes(e, t) {
		for (let n = this.treeAdapter.getFirstChild(e); n; n = this.treeAdapter.getFirstChild(e)) this.treeAdapter.detachNode(n), this.treeAdapter.appendChild(t, n);
	}
	_setEndLocation(e, t) {
		if (this.treeAdapter.getNodeSourceCodeLocation(e) && t.location) {
			let n = t.location, r = this.treeAdapter.getTagName(e), i = t.type === h.END_TAG && r === t.tagName ? {
				endTag: { ...n },
				endLine: n.endLine,
				endCol: n.endCol,
				endOffset: n.endOffset
			} : {
				endLine: n.startLine,
				endCol: n.startCol,
				endOffset: n.startOffset
			};
			this.treeAdapter.updateNodeSourceCodeLocation(e, i);
		}
	}
	shouldProcessStartTagTokenInForeignContent(e) {
		if (!this.currentNotInHTML) return !1;
		let t, n;
		return this.openElements.stackTop === 0 && this.fragmentContext ? (t = this.fragmentContext, n = this.fragmentContextID) : {current: t, currentTagId: n} = this.openElements, e.tagID === k.SVG && this.treeAdapter.getTagName(t) === O.ANNOTATION_XML && this.treeAdapter.getNamespaceURI(t) === T.MATHML ? !1 : this.tokenizer.inForeignNode || (e.tagID === k.MGLYPH || e.tagID === k.MALIGNMARK) && n !== void 0 && !this._isIntegrationPoint(n, t, T.HTML);
	}
	_processToken(e) {
		switch (e.type) {
			case h.CHARACTER:
				this.onCharacter(e);
				break;
			case h.NULL_CHARACTER:
				this.onNullCharacter(e);
				break;
			case h.COMMENT:
				this.onComment(e);
				break;
			case h.DOCTYPE:
				this.onDoctype(e);
				break;
			case h.START_TAG:
				this._processStartTag(e);
				break;
			case h.END_TAG:
				this.onEndTag(e);
				break;
			case h.EOF:
				this.onEof(e);
				break;
			case h.WHITESPACE_CHARACTER: this.onWhitespaceCharacter(e);
		}
	}
	_isIntegrationPoint(e, t, n) {
		return it(e, this.treeAdapter.getNamespaceURI(t), this.treeAdapter.getAttrList(t), n);
	}
	_reconstructActiveFormattingElements() {
		let e = this.activeFormattingElements.entries.length;
		if (e) {
			let t = this.activeFormattingElements.entries.findIndex((e) => e.type === F.Marker || this.openElements.contains(e.element)), n = t === -1 ? e - 1 : t - 1;
			for (let e = n; e >= 0; e--) {
				let t = this.activeFormattingElements.entries[e];
				this._insertElement(t.token, this.treeAdapter.getNamespaceURI(t.element)), t.element = this.openElements.current;
			}
		}
	}
	_closeTableCell() {
		this.openElements.generateImpliedEndTags(), this.openElements.popUntilTableCellPopped(), this.activeFormattingElements.clearToLastMarker(), this.insertionMode = L.IN_ROW;
	}
	_closePElement() {
		this.openElements.generateImpliedEndTagsWithExclusion(k.P), this.openElements.popUntilTagNamePopped(k.P);
	}
	_resetInsertionMode() {
		for (let e = this.openElements.stackTop; e >= 0; e--) switch (e === 0 && this.fragmentContext ? this.fragmentContextID : this.openElements.tagIDs[e]) {
			case k.TR:
				this.insertionMode = L.IN_ROW;
				return;
			case k.TBODY:
			case k.THEAD:
			case k.TFOOT:
				this.insertionMode = L.IN_TABLE_BODY;
				return;
			case k.CAPTION:
				this.insertionMode = L.IN_CAPTION;
				return;
			case k.COLGROUP:
				this.insertionMode = L.IN_COLUMN_GROUP;
				return;
			case k.TABLE:
				this.insertionMode = L.IN_TABLE;
				return;
			case k.BODY:
				this.insertionMode = L.IN_BODY;
				return;
			case k.FRAMESET:
				this.insertionMode = L.IN_FRAMESET;
				return;
			case k.SELECT:
				this._resetInsertionModeForSelect(e);
				return;
			case k.TEMPLATE:
				this.insertionMode = this.tmplInsertionModeStack[0];
				return;
			case k.HTML:
				this.insertionMode = this.headElement ? L.AFTER_HEAD : L.BEFORE_HEAD;
				return;
			case k.TD:
			case k.TH:
				if (e > 0) {
					this.insertionMode = L.IN_CELL;
					return;
				}
				break;
			case k.HEAD: if (e > 0) {
				this.insertionMode = L.IN_HEAD;
				return;
			}
		}
		this.insertionMode = L.IN_BODY;
	}
	_resetInsertionModeForSelect(e) {
		if (e > 0) for (let t = e - 1; t > 0; t--) {
			let e = this.openElements.tagIDs[t];
			if (e === k.TEMPLATE) break;
			if (e === k.TABLE) {
				this.insertionMode = L.IN_SELECT_IN_TABLE;
				return;
			}
		}
		this.insertionMode = L.IN_SELECT;
	}
	_isElementCausesFosterParenting(e) {
		return lt.has(e);
	}
	_shouldFosterParentOnInsertion() {
		return this.fosterParentingEnabled && this.openElements.currentTagId !== void 0 && this._isElementCausesFosterParenting(this.openElements.currentTagId);
	}
	_findFosterParentingLocation() {
		for (let e = this.openElements.stackTop; e >= 0; e--) {
			let t = this.openElements.items[e];
			switch (this.openElements.tagIDs[e]) {
				case k.TEMPLATE:
					if (this.treeAdapter.getNamespaceURI(t) === T.HTML) return {
						parent: this.treeAdapter.getTemplateContent(t),
						beforeElement: null
					};
					break;
				case k.TABLE: {
					let n = this.treeAdapter.getParentNode(t);
					return n ? {
						parent: n,
						beforeElement: t
					} : {
						parent: this.openElements.items[e - 1],
						beforeElement: null
					};
				}
			}
		}
		return {
			parent: this.openElements.items[0],
			beforeElement: null
		};
	}
	_fosterParentElement(e) {
		let t = this._findFosterParentingLocation();
		t.beforeElement ? this.treeAdapter.insertBefore(t.parent, e, t.beforeElement) : this.treeAdapter.appendChild(t.parent, e);
	}
	_isSpecialElement(e, t) {
		return ce[this.treeAdapter.getNamespaceURI(e)].has(t);
	}
	onCharacter(e) {
		if (this.skipNextNewLine = !1, this.tokenizer.inForeignNode) {
			vr(this, e);
			return;
		}
		switch (this.insertionMode) {
			case L.INITIAL:
				R(this, e);
				break;
			case L.BEFORE_HTML:
				z(this, e);
				break;
			case L.BEFORE_HEAD:
				B(this, e);
				break;
			case L.IN_HEAD:
				U(this, e);
				break;
			case L.IN_HEAD_NO_SCRIPT:
				W(this, e);
				break;
			case L.AFTER_HEAD:
				G(this, e);
				break;
			case L.IN_BODY:
			case L.IN_CAPTION:
			case L.IN_CELL:
			case L.IN_TEMPLATE:
				Ft(this, e);
				break;
			case L.TEXT:
			case L.IN_SELECT:
			case L.IN_SELECT_IN_TABLE:
				this._insertCharacters(e);
				break;
			case L.IN_TABLE:
			case L.IN_TABLE_BODY:
			case L.IN_ROW:
				An(this, e);
				break;
			case L.IN_TABLE_TEXT:
				Bn(this, e);
				break;
			case L.IN_COLUMN_GROUP:
				qn(this, e);
				break;
			case L.AFTER_BODY:
				lr(this, e);
				break;
			case L.AFTER_AFTER_BODY: hr(this, e);
		}
	}
	onNullCharacter(e) {
		if (this.skipNextNewLine = !1, this.tokenizer.inForeignNode) {
			_r(this, e);
			return;
		}
		switch (this.insertionMode) {
			case L.INITIAL:
				R(this, e);
				break;
			case L.BEFORE_HTML:
				z(this, e);
				break;
			case L.BEFORE_HEAD:
				B(this, e);
				break;
			case L.IN_HEAD:
				U(this, e);
				break;
			case L.IN_HEAD_NO_SCRIPT:
				W(this, e);
				break;
			case L.AFTER_HEAD:
				G(this, e);
				break;
			case L.TEXT:
				this._insertCharacters(e);
				break;
			case L.IN_TABLE:
			case L.IN_TABLE_BODY:
			case L.IN_ROW:
				An(this, e);
				break;
			case L.IN_COLUMN_GROUP:
				qn(this, e);
				break;
			case L.AFTER_BODY:
				lr(this, e);
				break;
			case L.AFTER_AFTER_BODY: hr(this, e);
		}
	}
	onComment(e) {
		if (this.skipNextNewLine = !1, this.currentNotInHTML) {
			yt(this, e);
			return;
		}
		switch (this.insertionMode) {
			case L.INITIAL:
			case L.BEFORE_HTML:
			case L.BEFORE_HEAD:
			case L.IN_HEAD:
			case L.IN_HEAD_NO_SCRIPT:
			case L.AFTER_HEAD:
			case L.IN_BODY:
			case L.IN_TABLE:
			case L.IN_CAPTION:
			case L.IN_COLUMN_GROUP:
			case L.IN_TABLE_BODY:
			case L.IN_ROW:
			case L.IN_CELL:
			case L.IN_SELECT:
			case L.IN_SELECT_IN_TABLE:
			case L.IN_TEMPLATE:
			case L.IN_FRAMESET:
			case L.AFTER_FRAMESET:
				yt(this, e);
				break;
			case L.IN_TABLE_TEXT:
				Vn(this, e);
				break;
			case L.AFTER_BODY:
				bt(this, e);
				break;
			case L.AFTER_AFTER_BODY:
			case L.AFTER_AFTER_FRAMESET: xt(this, e);
		}
	}
	onDoctype(e) {
		switch (this.skipNextNewLine = !1, this.insertionMode) {
			case L.INITIAL:
				Ct(this, e);
				break;
			case L.BEFORE_HEAD:
			case L.IN_HEAD:
			case L.IN_HEAD_NO_SCRIPT:
			case L.AFTER_HEAD:
				this._err(e, f.misplacedDoctype);
				break;
			case L.IN_TABLE_TEXT: Vn(this, e);
		}
	}
	onStartTag(e) {
		this.skipNextNewLine = !1, this.currentToken = e, this._processStartTag(e), e.selfClosing && !e.ackSelfClosing && this._err(e, f.nonVoidHtmlElementStartTagWithTrailingSolidus);
	}
	_processStartTag(e) {
		this.shouldProcessStartTagTokenInForeignContent(e) ? br(this, e) : this._startTagOutsideForeignContent(e);
	}
	_startTagOutsideForeignContent(e) {
		switch (this.insertionMode) {
			case L.INITIAL:
				R(this, e);
				break;
			case L.BEFORE_HTML:
				wt(this, e);
				break;
			case L.BEFORE_HEAD:
				Et(this, e);
				break;
			case L.IN_HEAD:
				V(this, e);
				break;
			case L.IN_HEAD_NO_SCRIPT:
				kt(this, e);
				break;
			case L.AFTER_HEAD:
				jt(this, e);
				break;
			case L.IN_BODY:
				K(this, e);
				break;
			case L.IN_TABLE:
				q(this, e);
				break;
			case L.IN_TABLE_TEXT:
				Vn(this, e);
				break;
			case L.IN_CAPTION:
				Un(this, e);
				break;
			case L.IN_COLUMN_GROUP:
				Gn(this, e);
				break;
			case L.IN_TABLE_BODY:
				Jn(this, e);
				break;
			case L.IN_ROW:
				Xn(this, e);
				break;
			case L.IN_CELL:
				Qn(this, e);
				break;
			case L.IN_SELECT:
				er(this, e);
				break;
			case L.IN_SELECT_IN_TABLE:
				nr(this, e);
				break;
			case L.IN_TEMPLATE:
				ir(this, e);
				break;
			case L.AFTER_BODY:
				sr(this, e);
				break;
			case L.IN_FRAMESET:
				ur(this, e);
				break;
			case L.AFTER_FRAMESET:
				fr(this, e);
				break;
			case L.AFTER_AFTER_BODY:
				mr(this, e);
				break;
			case L.AFTER_AFTER_FRAMESET: gr(this, e);
		}
	}
	onEndTag(e) {
		this.skipNextNewLine = !1, this.currentToken = e, this.currentNotInHTML ? xr(this, e) : this._endTagOutsideForeignContent(e);
	}
	_endTagOutsideForeignContent(e) {
		switch (this.insertionMode) {
			case L.INITIAL:
				R(this, e);
				break;
			case L.BEFORE_HTML:
				Tt(this, e);
				break;
			case L.BEFORE_HEAD:
				Dt(this, e);
				break;
			case L.IN_HEAD:
				Ot(this, e);
				break;
			case L.IN_HEAD_NO_SCRIPT:
				At(this, e);
				break;
			case L.AFTER_HEAD:
				Mt(this, e);
				break;
			case L.IN_BODY:
				En(this, e);
				break;
			case L.TEXT:
				On(this, e);
				break;
			case L.IN_TABLE:
				J(this, e);
				break;
			case L.IN_TABLE_TEXT:
				Vn(this, e);
				break;
			case L.IN_CAPTION:
				Wn(this, e);
				break;
			case L.IN_COLUMN_GROUP:
				Kn(this, e);
				break;
			case L.IN_TABLE_BODY:
				Yn(this, e);
				break;
			case L.IN_ROW:
				Zn(this, e);
				break;
			case L.IN_CELL:
				$n(this, e);
				break;
			case L.IN_SELECT:
				tr(this, e);
				break;
			case L.IN_SELECT_IN_TABLE:
				rr(this, e);
				break;
			case L.IN_TEMPLATE:
				ar(this, e);
				break;
			case L.AFTER_BODY:
				cr(this, e);
				break;
			case L.IN_FRAMESET:
				dr(this, e);
				break;
			case L.AFTER_FRAMESET:
				pr(this, e);
				break;
			case L.AFTER_AFTER_BODY: hr(this, e);
		}
	}
	onEof(e) {
		switch (this.insertionMode) {
			case L.INITIAL:
				R(this, e);
				break;
			case L.BEFORE_HTML:
				z(this, e);
				break;
			case L.BEFORE_HEAD:
				B(this, e);
				break;
			case L.IN_HEAD:
				U(this, e);
				break;
			case L.IN_HEAD_NO_SCRIPT:
				W(this, e);
				break;
			case L.AFTER_HEAD:
				G(this, e);
				break;
			case L.IN_BODY:
			case L.IN_TABLE:
			case L.IN_CAPTION:
			case L.IN_COLUMN_GROUP:
			case L.IN_TABLE_BODY:
			case L.IN_ROW:
			case L.IN_CELL:
			case L.IN_SELECT:
			case L.IN_SELECT_IN_TABLE:
				Dn(this, e);
				break;
			case L.TEXT:
				kn(this, e);
				break;
			case L.IN_TABLE_TEXT:
				Vn(this, e);
				break;
			case L.IN_TEMPLATE:
				or(this, e);
				break;
			case L.AFTER_BODY:
			case L.IN_FRAMESET:
			case L.AFTER_FRAMESET:
			case L.AFTER_AFTER_BODY:
			case L.AFTER_AFTER_FRAMESET: St(this, e);
		}
	}
	onWhitespaceCharacter(e) {
		if (this.skipNextNewLine && (this.skipNextNewLine = !1, e.chars.charCodeAt(0) === a.LINE_FEED)) {
			if (e.chars.length === 1) return;
			e.chars = e.chars.substr(1);
		}
		if (this.tokenizer.inForeignNode) {
			this._insertCharacters(e);
			return;
		}
		switch (this.insertionMode) {
			case L.IN_HEAD:
			case L.IN_HEAD_NO_SCRIPT:
			case L.AFTER_HEAD:
			case L.TEXT:
			case L.IN_COLUMN_GROUP:
			case L.IN_SELECT:
			case L.IN_SELECT_IN_TABLE:
			case L.IN_FRAMESET:
			case L.AFTER_FRAMESET:
				this._insertCharacters(e);
				break;
			case L.IN_BODY:
			case L.IN_CAPTION:
			case L.IN_CELL:
			case L.IN_TEMPLATE:
			case L.AFTER_BODY:
			case L.AFTER_AFTER_BODY:
			case L.AFTER_AFTER_FRAMESET:
				Pt(this, e);
				break;
			case L.IN_TABLE:
			case L.IN_TABLE_BODY:
			case L.IN_ROW:
				An(this, e);
				break;
			case L.IN_TABLE_TEXT: zn(this, e);
		}
	}
};
function ft(e, t) {
	let n = e.activeFormattingElements.getElementEntryInScopeWithTagName(t.tagName);
	return n ? e.openElements.contains(n.element) ? e.openElements.hasInScope(t.tagID) || (n = null) : (e.activeFormattingElements.removeEntry(n), n = null) : Tn(e, t), n;
}
function pt(e, t) {
	let n = null, r = e.openElements.stackTop;
	for (; r >= 0; r--) {
		let i = e.openElements.items[r];
		if (i === t.element) break;
		e._isSpecialElement(i, e.openElements.tagIDs[r]) && (n = i);
	}
	return n || (e.openElements.shortenToLength(Math.max(r, 0)), e.activeFormattingElements.removeEntry(t)), n;
}
function mt(e, t, n) {
	let r = t, i = e.openElements.getCommonAncestor(t);
	for (let a = 0, o = i; o !== n; a++, o = i) {
		i = e.openElements.getCommonAncestor(o);
		let n = e.activeFormattingElements.getElementEntry(o), s = n && a >= st;
		!n || s ? (s && e.activeFormattingElements.removeEntry(n), e.openElements.remove(o)) : (o = ht(e, n), r === t && (e.activeFormattingElements.bookmark = n), e.treeAdapter.detachNode(r), e.treeAdapter.appendChild(o, r), r = o);
	}
	return r;
}
function ht(e, t) {
	let n = e.treeAdapter.getNamespaceURI(t.element), r = e.treeAdapter.createElement(t.token.tagName, n, t.token.attrs);
	return e.openElements.replace(t.element, r), t.element = r, r;
}
function gt(e, t, n) {
	let r = se(e.treeAdapter.getTagName(t));
	if (e._isElementCausesFosterParenting(r)) e._fosterParentElement(n);
	else {
		let i = e.treeAdapter.getNamespaceURI(t);
		r === k.TEMPLATE && i === T.HTML && (t = e.treeAdapter.getTemplateContent(t)), e.treeAdapter.appendChild(t, n);
	}
}
function _t(e, t, n) {
	let r = e.treeAdapter.getNamespaceURI(n.element), { token: i } = n, a = e.treeAdapter.createElement(i.tagName, r, i.attrs);
	e._adoptNodes(t, a), e.treeAdapter.appendChild(t, a), e.activeFormattingElements.insertElementAfterBookmark(a, i), e.activeFormattingElements.removeEntry(n), e.openElements.remove(n.element), e.openElements.insertAfter(t, a, i.tagID);
}
function vt(e, t) {
	for (let n = 0; n < ot; n++) {
		let n = ft(e, t);
		if (!n) break;
		let r = pt(e, n);
		if (!r) break;
		e.activeFormattingElements.bookmark = n;
		let i = mt(e, r, n.element), a = e.openElements.getCommonAncestor(n.element);
		e.treeAdapter.detachNode(i), a && gt(e, a, i), _t(e, r, n);
	}
}
function yt(e, t) {
	e._appendCommentNode(t, e.openElements.currentTmplContentOrNode);
}
function bt(e, t) {
	e._appendCommentNode(t, e.openElements.items[0]);
}
function xt(e, t) {
	e._appendCommentNode(t, e.document);
}
function St(e, t) {
	if (e.stopped = !0, t.location) {
		let n = e.fragmentContext ? 0 : 2;
		for (let r = e.openElements.stackTop; r >= n; r--) e._setEndLocation(e.openElements.items[r], t);
		if (!e.fragmentContext && e.openElements.stackTop >= 0) {
			let n = e.openElements.items[0], r = e.treeAdapter.getNodeSourceCodeLocation(n);
			if (r && !r.endTag && (e._setEndLocation(n, t), e.openElements.stackTop >= 1)) {
				let n = e.openElements.items[1], r = e.treeAdapter.getNodeSourceCodeLocation(n);
				r && !r.endTag && e._setEndLocation(n, t);
			}
		}
	}
}
function Ct(e, t) {
	e._setDocumentType(t);
	let n = t.forceQuirks ? D.QUIRKS : Ue(t);
	He(t) || e._err(t, f.nonConformingDoctype), e.treeAdapter.setDocumentMode(e.document, n), e.insertionMode = L.BEFORE_HTML;
}
function R(e, t) {
	e._err(t, f.missingDoctype, !0), e.treeAdapter.setDocumentMode(e.document, D.QUIRKS), e.insertionMode = L.BEFORE_HTML, e._processToken(t);
}
function wt(e, t) {
	t.tagID === k.HTML ? (e._insertElement(t, T.HTML), e.insertionMode = L.BEFORE_HEAD) : z(e, t);
}
function Tt(e, t) {
	let n = t.tagID;
	(n === k.HTML || n === k.HEAD || n === k.BODY || n === k.BR) && z(e, t);
}
function z(e, t) {
	e._insertFakeRootElement(), e.insertionMode = L.BEFORE_HEAD, e._processToken(t);
}
function Et(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.HEAD:
			e._insertElement(t, T.HTML), e.headElement = e.openElements.current, e.insertionMode = L.IN_HEAD;
			break;
		default: B(e, t);
	}
}
function Dt(e, t) {
	let n = t.tagID;
	n === k.HEAD || n === k.BODY || n === k.HTML || n === k.BR ? B(e, t) : e._err(t, f.endTagWithoutMatchingOpenElement);
}
function B(e, t) {
	e._insertFakeElement(O.HEAD, k.HEAD), e.headElement = e.openElements.current, e.insertionMode = L.IN_HEAD, e._processToken(t);
}
function V(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.BASE:
		case k.BASEFONT:
		case k.BGSOUND:
		case k.LINK:
		case k.META:
			e._appendElement(t, T.HTML), t.ackSelfClosing = !0;
			break;
		case k.TITLE:
			e._switchToTextParsing(t, M.RCDATA);
			break;
		case k.NOSCRIPT:
			e.options.scriptingEnabled ? e._switchToTextParsing(t, M.RAWTEXT) : (e._insertElement(t, T.HTML), e.insertionMode = L.IN_HEAD_NO_SCRIPT);
			break;
		case k.NOFRAMES:
		case k.STYLE:
			e._switchToTextParsing(t, M.RAWTEXT);
			break;
		case k.SCRIPT:
			e._switchToTextParsing(t, M.SCRIPT_DATA);
			break;
		case k.TEMPLATE:
			e._insertTemplate(t), e.activeFormattingElements.insertMarker(), e.framesetOk = !1, e.insertionMode = L.IN_TEMPLATE, e.tmplInsertionModeStack.unshift(L.IN_TEMPLATE);
			break;
		case k.HEAD:
			e._err(t, f.misplacedStartTagForHeadElement);
			break;
		default: U(e, t);
	}
}
function Ot(e, t) {
	switch (t.tagID) {
		case k.HEAD:
			e.openElements.pop(), e.insertionMode = L.AFTER_HEAD;
			break;
		case k.BODY:
		case k.BR:
		case k.HTML:
			U(e, t);
			break;
		case k.TEMPLATE:
			H(e, t);
			break;
		default: e._err(t, f.endTagWithoutMatchingOpenElement);
	}
}
function H(e, t) {
	e.openElements.tmplCount > 0 ? (e.openElements.generateImpliedEndTagsThoroughly(), e.openElements.currentTagId !== k.TEMPLATE && e._err(t, f.closingOfElementWithOpenChildElements), e.openElements.popUntilTagNamePopped(k.TEMPLATE), e.activeFormattingElements.clearToLastMarker(), e.tmplInsertionModeStack.shift(), e._resetInsertionMode()) : e._err(t, f.endTagWithoutMatchingOpenElement);
}
function U(e, t) {
	e.openElements.pop(), e.insertionMode = L.AFTER_HEAD, e._processToken(t);
}
function kt(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.BASEFONT:
		case k.BGSOUND:
		case k.HEAD:
		case k.LINK:
		case k.META:
		case k.NOFRAMES:
		case k.STYLE:
			V(e, t);
			break;
		case k.NOSCRIPT:
			e._err(t, f.nestedNoscriptInHead);
			break;
		default: W(e, t);
	}
}
function At(e, t) {
	switch (t.tagID) {
		case k.NOSCRIPT:
			e.openElements.pop(), e.insertionMode = L.IN_HEAD;
			break;
		case k.BR:
			W(e, t);
			break;
		default: e._err(t, f.endTagWithoutMatchingOpenElement);
	}
}
function W(e, t) {
	let n = t.type === h.EOF ? f.openElementsLeftAfterEof : f.disallowedContentInNoscriptInHead;
	e._err(t, n), e.openElements.pop(), e.insertionMode = L.IN_HEAD, e._processToken(t);
}
function jt(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.BODY:
			e._insertElement(t, T.HTML), e.framesetOk = !1, e.insertionMode = L.IN_BODY;
			break;
		case k.FRAMESET:
			e._insertElement(t, T.HTML), e.insertionMode = L.IN_FRAMESET;
			break;
		case k.BASE:
		case k.BASEFONT:
		case k.BGSOUND:
		case k.LINK:
		case k.META:
		case k.NOFRAMES:
		case k.SCRIPT:
		case k.STYLE:
		case k.TEMPLATE:
		case k.TITLE:
			e._err(t, f.abandonedHeadElementChild), e.openElements.push(e.headElement, k.HEAD), V(e, t), e.openElements.remove(e.headElement);
			break;
		case k.HEAD:
			e._err(t, f.misplacedStartTagForHeadElement);
			break;
		default: G(e, t);
	}
}
function Mt(e, t) {
	switch (t.tagID) {
		case k.BODY:
		case k.HTML:
		case k.BR:
			G(e, t);
			break;
		case k.TEMPLATE:
			H(e, t);
			break;
		default: e._err(t, f.endTagWithoutMatchingOpenElement);
	}
}
function G(e, t) {
	e._insertFakeElement(O.BODY, k.BODY), e.insertionMode = L.IN_BODY, Nt(e, t);
}
function Nt(e, t) {
	switch (t.type) {
		case h.CHARACTER:
			Ft(e, t);
			break;
		case h.WHITESPACE_CHARACTER:
			Pt(e, t);
			break;
		case h.COMMENT:
			yt(e, t);
			break;
		case h.START_TAG:
			K(e, t);
			break;
		case h.END_TAG:
			En(e, t);
			break;
		case h.EOF: Dn(e, t);
	}
}
function Pt(e, t) {
	e._reconstructActiveFormattingElements(), e._insertCharacters(t);
}
function Ft(e, t) {
	e._reconstructActiveFormattingElements(), e._insertCharacters(t), e.framesetOk = !1;
}
function It(e, t) {
	e.openElements.tmplCount === 0 && e.treeAdapter.adoptAttributes(e.openElements.items[0], t.attrs);
}
function Lt(e, t) {
	let n = e.openElements.tryPeekProperlyNestedBodyElement();
	n && e.openElements.tmplCount === 0 && (e.framesetOk = !1, e.treeAdapter.adoptAttributes(n, t.attrs));
}
function Rt(e, t) {
	let n = e.openElements.tryPeekProperlyNestedBodyElement();
	e.framesetOk && n && (e.treeAdapter.detachNode(n), e.openElements.popAllUpToHtmlElement(), e._insertElement(t, T.HTML), e.insertionMode = L.IN_FRAMESET);
}
function zt(e, t) {
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._insertElement(t, T.HTML);
}
function Bt(e, t) {
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e.openElements.currentTagId !== void 0 && le.has(e.openElements.currentTagId) && e.openElements.pop(), e._insertElement(t, T.HTML);
}
function Vt(e, t) {
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._insertElement(t, T.HTML), e.skipNextNewLine = !0, e.framesetOk = !1;
}
function Ht(e, t) {
	let n = e.openElements.tmplCount > 0;
	(!e.formElement || n) && (e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._insertElement(t, T.HTML), n || (e.formElement = e.openElements.current));
}
function Ut(e, t) {
	e.framesetOk = !1;
	let n = t.tagID;
	for (let t = e.openElements.stackTop; t >= 0; t--) {
		let r = e.openElements.tagIDs[t];
		if (n === k.LI && r === k.LI || (n === k.DD || n === k.DT) && (r === k.DD || r === k.DT)) {
			e.openElements.generateImpliedEndTagsWithExclusion(r), e.openElements.popUntilTagNamePopped(r);
			break;
		}
		if (r !== k.ADDRESS && r !== k.DIV && r !== k.P && e._isSpecialElement(e.openElements.items[t], r)) break;
	}
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._insertElement(t, T.HTML);
}
function Wt(e, t) {
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._insertElement(t, T.HTML), e.tokenizer.state = M.PLAINTEXT;
}
function Gt(e, t) {
	e.openElements.hasInScope(k.BUTTON) && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilTagNamePopped(k.BUTTON)), e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML), e.framesetOk = !1;
}
function Kt(e, t) {
	let n = e.activeFormattingElements.getElementEntryInScopeWithTagName(O.A);
	n && (vt(e, t), e.openElements.remove(n.element), e.activeFormattingElements.removeEntry(n)), e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML), e.activeFormattingElements.pushElement(e.openElements.current, t);
}
function qt(e, t) {
	e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML), e.activeFormattingElements.pushElement(e.openElements.current, t);
}
function Jt(e, t) {
	e._reconstructActiveFormattingElements(), e.openElements.hasInScope(k.NOBR) && (vt(e, t), e._reconstructActiveFormattingElements()), e._insertElement(t, T.HTML), e.activeFormattingElements.pushElement(e.openElements.current, t);
}
function Yt(e, t) {
	e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML), e.activeFormattingElements.insertMarker(), e.framesetOk = !1;
}
function Xt(e, t) {
	e.treeAdapter.getDocumentMode(e.document) !== D.QUIRKS && e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._insertElement(t, T.HTML), e.framesetOk = !1, e.insertionMode = L.IN_TABLE;
}
function Zt(e, t) {
	e._reconstructActiveFormattingElements(), e._appendElement(t, T.HTML), e.framesetOk = !1, t.ackSelfClosing = !0;
}
function Qt(e) {
	let t = g(e, E.TYPE);
	return t != null && t.toLowerCase() === at;
}
function $t(e, t) {
	e._reconstructActiveFormattingElements(), e._appendElement(t, T.HTML), Qt(t) || (e.framesetOk = !1), t.ackSelfClosing = !0;
}
function en(e, t) {
	e._appendElement(t, T.HTML), t.ackSelfClosing = !0;
}
function tn(e, t) {
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._appendElement(t, T.HTML), e.framesetOk = !1, t.ackSelfClosing = !0;
}
function nn(e, t) {
	t.tagName = O.IMG, t.tagID = k.IMG, Zt(e, t);
}
function rn(e, t) {
	e._insertElement(t, T.HTML), e.skipNextNewLine = !0, e.tokenizer.state = M.RCDATA, e.originalInsertionMode = e.insertionMode, e.framesetOk = !1, e.insertionMode = L.TEXT;
}
function an(e, t) {
	e.openElements.hasInButtonScope(k.P) && e._closePElement(), e._reconstructActiveFormattingElements(), e.framesetOk = !1, e._switchToTextParsing(t, M.RAWTEXT);
}
function on(e, t) {
	e.framesetOk = !1, e._switchToTextParsing(t, M.RAWTEXT);
}
function sn(e, t) {
	e._switchToTextParsing(t, M.RAWTEXT);
}
function cn(e, t) {
	e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML), e.framesetOk = !1, e.insertionMode = e.insertionMode === L.IN_TABLE || e.insertionMode === L.IN_CAPTION || e.insertionMode === L.IN_TABLE_BODY || e.insertionMode === L.IN_ROW || e.insertionMode === L.IN_CELL ? L.IN_SELECT_IN_TABLE : L.IN_SELECT;
}
function ln(e, t) {
	e.openElements.currentTagId === k.OPTION && e.openElements.pop(), e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML);
}
function un(e, t) {
	e.openElements.hasInScope(k.RUBY) && e.openElements.generateImpliedEndTags(), e._insertElement(t, T.HTML);
}
function dn(e, t) {
	e.openElements.hasInScope(k.RUBY) && e.openElements.generateImpliedEndTagsWithExclusion(k.RTC), e._insertElement(t, T.HTML);
}
function fn(e, t) {
	e._reconstructActiveFormattingElements(), Qe(t), et(t), t.selfClosing ? e._appendElement(t, T.MATHML) : e._insertElement(t, T.MATHML), t.ackSelfClosing = !0;
}
function pn(e, t) {
	e._reconstructActiveFormattingElements(), $e(t), et(t), t.selfClosing ? e._appendElement(t, T.SVG) : e._insertElement(t, T.SVG), t.ackSelfClosing = !0;
}
function mn(e, t) {
	e._reconstructActiveFormattingElements(), e._insertElement(t, T.HTML);
}
function K(e, t) {
	switch (t.tagID) {
		case k.I:
		case k.S:
		case k.B:
		case k.U:
		case k.EM:
		case k.TT:
		case k.BIG:
		case k.CODE:
		case k.FONT:
		case k.SMALL:
		case k.STRIKE:
		case k.STRONG:
			qt(e, t);
			break;
		case k.A:
			Kt(e, t);
			break;
		case k.H1:
		case k.H2:
		case k.H3:
		case k.H4:
		case k.H5:
		case k.H6:
			Bt(e, t);
			break;
		case k.P:
		case k.DL:
		case k.OL:
		case k.UL:
		case k.DIV:
		case k.DIR:
		case k.NAV:
		case k.MAIN:
		case k.MENU:
		case k.ASIDE:
		case k.CENTER:
		case k.FIGURE:
		case k.FOOTER:
		case k.HEADER:
		case k.HGROUP:
		case k.DIALOG:
		case k.DETAILS:
		case k.ADDRESS:
		case k.ARTICLE:
		case k.SEARCH:
		case k.SECTION:
		case k.SUMMARY:
		case k.FIELDSET:
		case k.BLOCKQUOTE:
		case k.FIGCAPTION:
			zt(e, t);
			break;
		case k.LI:
		case k.DD:
		case k.DT:
			Ut(e, t);
			break;
		case k.BR:
		case k.IMG:
		case k.WBR:
		case k.AREA:
		case k.EMBED:
		case k.KEYGEN:
			Zt(e, t);
			break;
		case k.HR:
			tn(e, t);
			break;
		case k.RB:
		case k.RTC:
			un(e, t);
			break;
		case k.RT:
		case k.RP:
			dn(e, t);
			break;
		case k.PRE:
		case k.LISTING:
			Vt(e, t);
			break;
		case k.XMP:
			an(e, t);
			break;
		case k.SVG:
			pn(e, t);
			break;
		case k.HTML:
			It(e, t);
			break;
		case k.BASE:
		case k.LINK:
		case k.META:
		case k.STYLE:
		case k.TITLE:
		case k.SCRIPT:
		case k.BGSOUND:
		case k.BASEFONT:
		case k.TEMPLATE:
			V(e, t);
			break;
		case k.BODY:
			Lt(e, t);
			break;
		case k.FORM:
			Ht(e, t);
			break;
		case k.NOBR:
			Jt(e, t);
			break;
		case k.MATH:
			fn(e, t);
			break;
		case k.TABLE:
			Xt(e, t);
			break;
		case k.INPUT:
			$t(e, t);
			break;
		case k.PARAM:
		case k.TRACK:
		case k.SOURCE:
			en(e, t);
			break;
		case k.IMAGE:
			nn(e, t);
			break;
		case k.BUTTON:
			Gt(e, t);
			break;
		case k.APPLET:
		case k.OBJECT:
		case k.MARQUEE:
			Yt(e, t);
			break;
		case k.IFRAME:
			on(e, t);
			break;
		case k.SELECT:
			cn(e, t);
			break;
		case k.OPTION:
		case k.OPTGROUP:
			ln(e, t);
			break;
		case k.NOEMBED:
		case k.NOFRAMES:
			sn(e, t);
			break;
		case k.FRAMESET:
			Rt(e, t);
			break;
		case k.TEXTAREA:
			rn(e, t);
			break;
		case k.NOSCRIPT:
			e.options.scriptingEnabled ? sn(e, t) : mn(e, t);
			break;
		case k.PLAINTEXT:
			Wt(e, t);
			break;
		case k.COL:
		case k.TH:
		case k.TD:
		case k.TR:
		case k.HEAD:
		case k.FRAME:
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
		case k.CAPTION:
		case k.COLGROUP: break;
		default: mn(e, t);
	}
}
function hn(e, t) {
	if (e.openElements.hasInScope(k.BODY) && (e.insertionMode = L.AFTER_BODY, e.options.sourceCodeLocationInfo)) {
		let n = e.openElements.tryPeekProperlyNestedBodyElement();
		n && e._setEndLocation(n, t);
	}
}
function gn(e, t) {
	e.openElements.hasInScope(k.BODY) && (e.insertionMode = L.AFTER_BODY, cr(e, t));
}
function _n(e, t) {
	let n = t.tagID;
	e.openElements.hasInScope(n) && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilTagNamePopped(n));
}
function vn(e) {
	let t = e.openElements.tmplCount > 0, { formElement: n } = e;
	t || (e.formElement = null), (n || t) && e.openElements.hasInScope(k.FORM) && (e.openElements.generateImpliedEndTags(), t ? e.openElements.popUntilTagNamePopped(k.FORM) : n && e.openElements.remove(n));
}
function yn(e) {
	e.openElements.hasInButtonScope(k.P) || e._insertFakeElement(O.P, k.P), e._closePElement();
}
function bn(e) {
	e.openElements.hasInListItemScope(k.LI) && (e.openElements.generateImpliedEndTagsWithExclusion(k.LI), e.openElements.popUntilTagNamePopped(k.LI));
}
function xn(e, t) {
	let n = t.tagID;
	e.openElements.hasInScope(n) && (e.openElements.generateImpliedEndTagsWithExclusion(n), e.openElements.popUntilTagNamePopped(n));
}
function Sn(e) {
	e.openElements.hasNumberedHeaderInScope() && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilNumberedHeaderPopped());
}
function Cn(e, t) {
	let n = t.tagID;
	e.openElements.hasInScope(n) && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilTagNamePopped(n), e.activeFormattingElements.clearToLastMarker());
}
function wn(e) {
	e._reconstructActiveFormattingElements(), e._insertFakeElement(O.BR, k.BR), e.openElements.pop(), e.framesetOk = !1;
}
function Tn(e, t) {
	let n = t.tagName, r = t.tagID;
	for (let t = e.openElements.stackTop; t > 0; t--) {
		let i = e.openElements.items[t], a = e.openElements.tagIDs[t];
		if (r === a && (r !== k.UNKNOWN || e.treeAdapter.getTagName(i) === n)) {
			e.openElements.generateImpliedEndTagsWithExclusion(r), e.openElements.stackTop >= t && e.openElements.shortenToLength(t);
			break;
		}
		if (e._isSpecialElement(i, a)) break;
	}
}
function En(e, t) {
	switch (t.tagID) {
		case k.A:
		case k.B:
		case k.I:
		case k.S:
		case k.U:
		case k.EM:
		case k.TT:
		case k.BIG:
		case k.CODE:
		case k.FONT:
		case k.NOBR:
		case k.SMALL:
		case k.STRIKE:
		case k.STRONG:
			vt(e, t);
			break;
		case k.P:
			yn(e);
			break;
		case k.DL:
		case k.UL:
		case k.OL:
		case k.DIR:
		case k.DIV:
		case k.NAV:
		case k.PRE:
		case k.MAIN:
		case k.MENU:
		case k.ASIDE:
		case k.BUTTON:
		case k.CENTER:
		case k.FIGURE:
		case k.FOOTER:
		case k.HEADER:
		case k.HGROUP:
		case k.DIALOG:
		case k.ADDRESS:
		case k.ARTICLE:
		case k.DETAILS:
		case k.SEARCH:
		case k.SECTION:
		case k.SUMMARY:
		case k.LISTING:
		case k.FIELDSET:
		case k.BLOCKQUOTE:
		case k.FIGCAPTION:
			_n(e, t);
			break;
		case k.LI:
			bn(e);
			break;
		case k.DD:
		case k.DT:
			xn(e, t);
			break;
		case k.H1:
		case k.H2:
		case k.H3:
		case k.H4:
		case k.H5:
		case k.H6:
			Sn(e);
			break;
		case k.BR:
			wn(e);
			break;
		case k.BODY:
			hn(e, t);
			break;
		case k.HTML:
			gn(e, t);
			break;
		case k.FORM:
			vn(e);
			break;
		case k.APPLET:
		case k.OBJECT:
		case k.MARQUEE:
			Cn(e, t);
			break;
		case k.TEMPLATE:
			H(e, t);
			break;
		default: Tn(e, t);
	}
}
function Dn(e, t) {
	e.tmplInsertionModeStack.length > 0 ? or(e, t) : St(e, t);
}
function On(e, t) {
	var n;
	t.tagID === k.SCRIPT && ((n = e.scriptHandler) == null || n.call(e, e.openElements.current)), e.openElements.pop(), e.insertionMode = e.originalInsertionMode;
}
function kn(e, t) {
	e._err(t, f.eofInElementThatCanContainOnlyText), e.openElements.pop(), e.insertionMode = e.originalInsertionMode, e.onEof(t);
}
function An(e, t) {
	if (e.openElements.currentTagId !== void 0 && lt.has(e.openElements.currentTagId)) switch (e.pendingCharacterTokens.length = 0, e.hasNonWhitespacePendingCharacterToken = !1, e.originalInsertionMode = e.insertionMode, e.insertionMode = L.IN_TABLE_TEXT, t.type) {
		case h.CHARACTER:
			Bn(e, t);
			break;
		case h.WHITESPACE_CHARACTER: zn(e, t);
	}
	else Y(e, t);
}
function jn(e, t) {
	e.openElements.clearBackToTableContext(), e.activeFormattingElements.insertMarker(), e._insertElement(t, T.HTML), e.insertionMode = L.IN_CAPTION;
}
function Mn(e, t) {
	e.openElements.clearBackToTableContext(), e._insertElement(t, T.HTML), e.insertionMode = L.IN_COLUMN_GROUP;
}
function Nn(e, t) {
	e.openElements.clearBackToTableContext(), e._insertFakeElement(O.COLGROUP, k.COLGROUP), e.insertionMode = L.IN_COLUMN_GROUP, Gn(e, t);
}
function Pn(e, t) {
	e.openElements.clearBackToTableContext(), e._insertElement(t, T.HTML), e.insertionMode = L.IN_TABLE_BODY;
}
function Fn(e, t) {
	e.openElements.clearBackToTableContext(), e._insertFakeElement(O.TBODY, k.TBODY), e.insertionMode = L.IN_TABLE_BODY, Jn(e, t);
}
function In(e, t) {
	e.openElements.hasInTableScope(k.TABLE) && (e.openElements.popUntilTagNamePopped(k.TABLE), e._resetInsertionMode(), e._processStartTag(t));
}
function Ln(e, t) {
	Qt(t) ? e._appendElement(t, T.HTML) : Y(e, t), t.ackSelfClosing = !0;
}
function Rn(e, t) {
	!e.formElement && e.openElements.tmplCount === 0 && (e._insertElement(t, T.HTML), e.formElement = e.openElements.current, e.openElements.pop());
}
function q(e, t) {
	switch (t.tagID) {
		case k.TD:
		case k.TH:
		case k.TR:
			Fn(e, t);
			break;
		case k.STYLE:
		case k.SCRIPT:
		case k.TEMPLATE:
			V(e, t);
			break;
		case k.COL:
			Nn(e, t);
			break;
		case k.FORM:
			Rn(e, t);
			break;
		case k.TABLE:
			In(e, t);
			break;
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
			Pn(e, t);
			break;
		case k.INPUT:
			Ln(e, t);
			break;
		case k.CAPTION:
			jn(e, t);
			break;
		case k.COLGROUP:
			Mn(e, t);
			break;
		default: Y(e, t);
	}
}
function J(e, t) {
	switch (t.tagID) {
		case k.TABLE:
			e.openElements.hasInTableScope(k.TABLE) && (e.openElements.popUntilTagNamePopped(k.TABLE), e._resetInsertionMode());
			break;
		case k.TEMPLATE:
			H(e, t);
			break;
		case k.BODY:
		case k.CAPTION:
		case k.COL:
		case k.COLGROUP:
		case k.HTML:
		case k.TBODY:
		case k.TD:
		case k.TFOOT:
		case k.TH:
		case k.THEAD:
		case k.TR: break;
		default: Y(e, t);
	}
}
function Y(e, t) {
	let n = e.fosterParentingEnabled;
	e.fosterParentingEnabled = !0, Nt(e, t), e.fosterParentingEnabled = n;
}
function zn(e, t) {
	e.pendingCharacterTokens.push(t);
}
function Bn(e, t) {
	e.pendingCharacterTokens.push(t), e.hasNonWhitespacePendingCharacterToken = !0;
}
function Vn(e, t) {
	let n = 0;
	if (e.hasNonWhitespacePendingCharacterToken) for (; n < e.pendingCharacterTokens.length; n++) Y(e, e.pendingCharacterTokens[n]);
	else for (; n < e.pendingCharacterTokens.length; n++) e._insertCharacters(e.pendingCharacterTokens[n]);
	e.insertionMode = e.originalInsertionMode, e._processToken(t);
}
var Hn = /* @__PURE__ */ new Set([
	k.CAPTION,
	k.COL,
	k.COLGROUP,
	k.TBODY,
	k.TD,
	k.TFOOT,
	k.TH,
	k.THEAD,
	k.TR
]);
function Un(e, t) {
	let n = t.tagID;
	Hn.has(n) ? e.openElements.hasInTableScope(k.CAPTION) && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilTagNamePopped(k.CAPTION), e.activeFormattingElements.clearToLastMarker(), e.insertionMode = L.IN_TABLE, q(e, t)) : K(e, t);
}
function Wn(e, t) {
	let n = t.tagID;
	switch (n) {
		case k.CAPTION:
		case k.TABLE:
			e.openElements.hasInTableScope(k.CAPTION) && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilTagNamePopped(k.CAPTION), e.activeFormattingElements.clearToLastMarker(), e.insertionMode = L.IN_TABLE, n === k.TABLE && J(e, t));
			break;
		case k.BODY:
		case k.COL:
		case k.COLGROUP:
		case k.HTML:
		case k.TBODY:
		case k.TD:
		case k.TFOOT:
		case k.TH:
		case k.THEAD:
		case k.TR: break;
		default: En(e, t);
	}
}
function Gn(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.COL:
			e._appendElement(t, T.HTML), t.ackSelfClosing = !0;
			break;
		case k.TEMPLATE:
			V(e, t);
			break;
		default: qn(e, t);
	}
}
function Kn(e, t) {
	switch (t.tagID) {
		case k.COLGROUP:
			e.openElements.currentTagId === k.COLGROUP && (e.openElements.pop(), e.insertionMode = L.IN_TABLE);
			break;
		case k.TEMPLATE:
			H(e, t);
			break;
		case k.COL: break;
		default: qn(e, t);
	}
}
function qn(e, t) {
	e.openElements.currentTagId === k.COLGROUP && (e.openElements.pop(), e.insertionMode = L.IN_TABLE, e._processToken(t));
}
function Jn(e, t) {
	switch (t.tagID) {
		case k.TR:
			e.openElements.clearBackToTableBodyContext(), e._insertElement(t, T.HTML), e.insertionMode = L.IN_ROW;
			break;
		case k.TH:
		case k.TD:
			e.openElements.clearBackToTableBodyContext(), e._insertFakeElement(O.TR, k.TR), e.insertionMode = L.IN_ROW, Xn(e, t);
			break;
		case k.CAPTION:
		case k.COL:
		case k.COLGROUP:
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
			e.openElements.hasTableBodyContextInTableScope() && (e.openElements.clearBackToTableBodyContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE, q(e, t));
			break;
		default: q(e, t);
	}
}
function Yn(e, t) {
	let n = t.tagID;
	switch (t.tagID) {
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
			e.openElements.hasInTableScope(n) && (e.openElements.clearBackToTableBodyContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE);
			break;
		case k.TABLE:
			e.openElements.hasTableBodyContextInTableScope() && (e.openElements.clearBackToTableBodyContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE, J(e, t));
			break;
		case k.BODY:
		case k.CAPTION:
		case k.COL:
		case k.COLGROUP:
		case k.HTML:
		case k.TD:
		case k.TH:
		case k.TR: break;
		default: J(e, t);
	}
}
function Xn(e, t) {
	switch (t.tagID) {
		case k.TH:
		case k.TD:
			e.openElements.clearBackToTableRowContext(), e._insertElement(t, T.HTML), e.insertionMode = L.IN_CELL, e.activeFormattingElements.insertMarker();
			break;
		case k.CAPTION:
		case k.COL:
		case k.COLGROUP:
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
		case k.TR:
			e.openElements.hasInTableScope(k.TR) && (e.openElements.clearBackToTableRowContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE_BODY, Jn(e, t));
			break;
		default: q(e, t);
	}
}
function Zn(e, t) {
	switch (t.tagID) {
		case k.TR:
			e.openElements.hasInTableScope(k.TR) && (e.openElements.clearBackToTableRowContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE_BODY);
			break;
		case k.TABLE:
			e.openElements.hasInTableScope(k.TR) && (e.openElements.clearBackToTableRowContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE_BODY, Yn(e, t));
			break;
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
			(e.openElements.hasInTableScope(t.tagID) || e.openElements.hasInTableScope(k.TR)) && (e.openElements.clearBackToTableRowContext(), e.openElements.pop(), e.insertionMode = L.IN_TABLE_BODY, Yn(e, t));
			break;
		case k.BODY:
		case k.CAPTION:
		case k.COL:
		case k.COLGROUP:
		case k.HTML:
		case k.TD:
		case k.TH: break;
		default: J(e, t);
	}
}
function Qn(e, t) {
	let n = t.tagID;
	Hn.has(n) ? (e.openElements.hasInTableScope(k.TD) || e.openElements.hasInTableScope(k.TH)) && (e._closeTableCell(), Xn(e, t)) : K(e, t);
}
function $n(e, t) {
	let n = t.tagID;
	switch (n) {
		case k.TD:
		case k.TH:
			e.openElements.hasInTableScope(n) && (e.openElements.generateImpliedEndTags(), e.openElements.popUntilTagNamePopped(n), e.activeFormattingElements.clearToLastMarker(), e.insertionMode = L.IN_ROW);
			break;
		case k.TABLE:
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
		case k.TR:
			e.openElements.hasInTableScope(n) && (e._closeTableCell(), Zn(e, t));
			break;
		case k.BODY:
		case k.CAPTION:
		case k.COL:
		case k.COLGROUP:
		case k.HTML: break;
		default: En(e, t);
	}
}
function er(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.OPTION:
			e.openElements.currentTagId === k.OPTION && e.openElements.pop(), e._insertElement(t, T.HTML);
			break;
		case k.OPTGROUP:
			e.openElements.currentTagId === k.OPTION && e.openElements.pop(), e.openElements.currentTagId === k.OPTGROUP && e.openElements.pop(), e._insertElement(t, T.HTML);
			break;
		case k.HR:
			e.openElements.currentTagId === k.OPTION && e.openElements.pop(), e.openElements.currentTagId === k.OPTGROUP && e.openElements.pop(), e._appendElement(t, T.HTML), t.ackSelfClosing = !0;
			break;
		case k.INPUT:
		case k.KEYGEN:
		case k.TEXTAREA:
		case k.SELECT:
			e.openElements.hasInSelectScope(k.SELECT) && (e.openElements.popUntilTagNamePopped(k.SELECT), e._resetInsertionMode(), t.tagID !== k.SELECT && e._processStartTag(t));
			break;
		case k.SCRIPT:
		case k.TEMPLATE: V(e, t);
	}
}
function tr(e, t) {
	switch (t.tagID) {
		case k.OPTGROUP:
			e.openElements.stackTop > 0 && e.openElements.currentTagId === k.OPTION && e.openElements.tagIDs[e.openElements.stackTop - 1] === k.OPTGROUP && e.openElements.pop(), e.openElements.currentTagId === k.OPTGROUP && e.openElements.pop();
			break;
		case k.OPTION:
			e.openElements.currentTagId === k.OPTION && e.openElements.pop();
			break;
		case k.SELECT:
			e.openElements.hasInSelectScope(k.SELECT) && (e.openElements.popUntilTagNamePopped(k.SELECT), e._resetInsertionMode());
			break;
		case k.TEMPLATE: H(e, t);
	}
}
function nr(e, t) {
	let n = t.tagID;
	n === k.CAPTION || n === k.TABLE || n === k.TBODY || n === k.TFOOT || n === k.THEAD || n === k.TR || n === k.TD || n === k.TH ? (e.openElements.popUntilTagNamePopped(k.SELECT), e._resetInsertionMode(), e._processStartTag(t)) : er(e, t);
}
function rr(e, t) {
	let n = t.tagID;
	n === k.CAPTION || n === k.TABLE || n === k.TBODY || n === k.TFOOT || n === k.THEAD || n === k.TR || n === k.TD || n === k.TH ? e.openElements.hasInTableScope(n) && (e.openElements.popUntilTagNamePopped(k.SELECT), e._resetInsertionMode(), e.onEndTag(t)) : tr(e, t);
}
function ir(e, t) {
	switch (t.tagID) {
		case k.BASE:
		case k.BASEFONT:
		case k.BGSOUND:
		case k.LINK:
		case k.META:
		case k.NOFRAMES:
		case k.SCRIPT:
		case k.STYLE:
		case k.TEMPLATE:
		case k.TITLE:
			V(e, t);
			break;
		case k.CAPTION:
		case k.COLGROUP:
		case k.TBODY:
		case k.TFOOT:
		case k.THEAD:
			e.tmplInsertionModeStack[0] = L.IN_TABLE, e.insertionMode = L.IN_TABLE, q(e, t);
			break;
		case k.COL:
			e.tmplInsertionModeStack[0] = L.IN_COLUMN_GROUP, e.insertionMode = L.IN_COLUMN_GROUP, Gn(e, t);
			break;
		case k.TR:
			e.tmplInsertionModeStack[0] = L.IN_TABLE_BODY, e.insertionMode = L.IN_TABLE_BODY, Jn(e, t);
			break;
		case k.TD:
		case k.TH:
			e.tmplInsertionModeStack[0] = L.IN_ROW, e.insertionMode = L.IN_ROW, Xn(e, t);
			break;
		default: e.tmplInsertionModeStack[0] = L.IN_BODY, e.insertionMode = L.IN_BODY, K(e, t);
	}
}
function ar(e, t) {
	t.tagID === k.TEMPLATE && H(e, t);
}
function or(e, t) {
	e.openElements.tmplCount > 0 ? (e.openElements.popUntilTagNamePopped(k.TEMPLATE), e.activeFormattingElements.clearToLastMarker(), e.tmplInsertionModeStack.shift(), e._resetInsertionMode(), e.onEof(t)) : St(e, t);
}
function sr(e, t) {
	t.tagID === k.HTML ? K(e, t) : lr(e, t);
}
function cr(e, t) {
	if (t.tagID === k.HTML) {
		if (e.fragmentContext || (e.insertionMode = L.AFTER_AFTER_BODY), e.options.sourceCodeLocationInfo && e.openElements.tagIDs[0] === k.HTML) {
			e._setEndLocation(e.openElements.items[0], t);
			let n = e.openElements.items[1];
			n && !e.treeAdapter.getNodeSourceCodeLocation(n)?.endTag && e._setEndLocation(n, t);
		}
	} else lr(e, t);
}
function lr(e, t) {
	e.insertionMode = L.IN_BODY, Nt(e, t);
}
function ur(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.FRAMESET:
			e._insertElement(t, T.HTML);
			break;
		case k.FRAME:
			e._appendElement(t, T.HTML), t.ackSelfClosing = !0;
			break;
		case k.NOFRAMES: V(e, t);
	}
}
function dr(e, t) {
	t.tagID === k.FRAMESET && !e.openElements.isRootHtmlElementCurrent() && (e.openElements.pop(), !e.fragmentContext && e.openElements.currentTagId !== k.FRAMESET && (e.insertionMode = L.AFTER_FRAMESET));
}
function fr(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.NOFRAMES: V(e, t);
	}
}
function pr(e, t) {
	t.tagID === k.HTML && (e.insertionMode = L.AFTER_AFTER_FRAMESET);
}
function mr(e, t) {
	t.tagID === k.HTML ? K(e, t) : hr(e, t);
}
function hr(e, t) {
	e.insertionMode = L.IN_BODY, Nt(e, t);
}
function gr(e, t) {
	switch (t.tagID) {
		case k.HTML:
			K(e, t);
			break;
		case k.NOFRAMES: V(e, t);
	}
}
function _r(e, t) {
	t.chars = "�", e._insertCharacters(t);
}
function vr(e, t) {
	e._insertCharacters(t), e.framesetOk = !1;
}
function yr(e) {
	for (; e.treeAdapter.getNamespaceURI(e.openElements.current) !== T.HTML && e.openElements.currentTagId !== void 0 && !e._isIntegrationPoint(e.openElements.currentTagId, e.openElements.current);) e.openElements.pop();
}
function br(e, t) {
	if (Ze(t)) yr(e), e._startTagOutsideForeignContent(t);
	else {
		let n = e._getAdjustedCurrentElement(), r = e.treeAdapter.getNamespaceURI(n);
		r === T.MATHML ? Qe(t) : r === T.SVG && (tt(t), $e(t)), et(t), t.selfClosing ? e._appendElement(t, r) : e._insertElement(t, r), t.ackSelfClosing = !0;
	}
}
function xr(e, t) {
	if (t.tagID === k.P || t.tagID === k.BR) {
		yr(e), e._endTagOutsideForeignContent(t);
		return;
	}
	for (let n = e.openElements.stackTop; n > 0; n--) {
		let r = e.openElements.items[n];
		if (e.treeAdapter.getNamespaceURI(r) === T.HTML) {
			e._endTagOutsideForeignContent(t);
			break;
		}
		let i = e.treeAdapter.getTagName(r);
		if (i.toLowerCase() === t.tagName) {
			t.tagName = i, e.openElements.shortenToLength(n);
			break;
		}
	}
}
O.AREA, O.BASE, O.BASEFONT, O.BGSOUND, O.BR, O.COL, O.EMBED, O.FRAME, O.HR, O.IMG, O.INPUT, O.KEYGEN, O.LINK, O.META, O.PARAM, O.SOURCE, O.TRACK, O.WBR;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/parse5@7.3.0/node_modules/parse5/dist/index.js
function Sr(e, t) {
	return dt.parse(e, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/media-desk-integration/node_modules/.pnpm/picocolors@1.1.1/node_modules/picocolors/picocolors.browser.js
var Cr = /* @__PURE__ */ t(((e, t) => {
	var n = String, r = function() {
		return {
			isColorSupported: !1,
			reset: n,
			bold: n,
			dim: n,
			italic: n,
			underline: n,
			inverse: n,
			hidden: n,
			strikethrough: n,
			black: n,
			red: n,
			green: n,
			yellow: n,
			blue: n,
			magenta: n,
			cyan: n,
			white: n,
			gray: n,
			bgBlack: n,
			bgRed: n,
			bgGreen: n,
			bgYellow: n,
			bgBlue: n,
			bgMagenta: n,
			bgCyan: n,
			bgWhite: n,
			blackBright: n,
			redBright: n,
			greenBright: n,
			yellowBright: n,
			blueBright: n,
			magentaBright: n,
			cyanBright: n,
			whiteBright: n,
			bgBlackBright: n,
			bgRedBright: n,
			bgGreenBright: n,
			bgYellowBright: n,
			bgBlueBright: n,
			bgMagentaBright: n,
			bgCyanBright: n,
			bgWhiteBright: n
		};
	};
	t.exports = r(), t.exports.createColors = r;
})), X = /* @__PURE__ */ t(((e, t) => {
	t.exports = {};
})), wr = /* @__PURE__ */ t(((e, t) => {
	var n = Cr(), r = X(), i = class e extends Error {
		constructor(t, n, r, i, a, o) {
			super(t), this.name = "CssSyntaxError", this.reason = t, a && (this.file = a), i && (this.source = i), o && (this.plugin = o), n !== void 0 && r !== void 0 && (typeof n == "number" ? (this.line = n, this.column = r) : (this.line = n.line, this.column = n.column, this.endLine = r.line, this.endColumn = r.column)), this.setMessage(), Error.captureStackTrace && Error.captureStackTrace(this, e);
		}
		setMessage() {
			this.message = this.plugin ? this.plugin + ": " : "", this.message += this.file ? this.file : "<css input>", this.line !== void 0 && (this.message += ":" + this.line + ":" + this.column), this.message += ": " + this.reason;
		}
		showSourceCode(e) {
			if (!this.source) return "";
			let t = this.source;
			e ??= n.isColorSupported;
			let i = (e) => e, a = (e) => e, o = (e) => e;
			if (e) {
				let { bold: e, gray: t, red: s } = n.createColors(!0);
				a = (t) => e(s(t)), i = (e) => t(e), r && (o = (e) => r(e));
			}
			let s = t.split(/\r?\n/), c = Math.max(this.line - 3, 0), l = Math.min(this.line + 2, s.length), u = String(l).length;
			return s.slice(c, l).map((e, t) => {
				let n = c + 1 + t, r = " " + (" " + n).slice(-u) + " | ";
				if (n === this.line) {
					if (e.length > 160) {
						let t = typeof this.endColumn == "number" ? this.endColumn : this.column, n = Math.max(0, this.column - 20), s = Math.max(this.column + 20, t + 20), c = e.slice(n, s), l = i(r.replace(/\d/g, " ")) + e.slice(n, this.column - 1).replace(/[^\t]/g, " ");
						return a(">") + i(r) + o(c) + "\n " + l + a("^");
					}
					let t = i(r.replace(/\d/g, " ")) + e.slice(0, this.column - 1).replace(/[^\t]/g, " ");
					return a(">") + i(r) + o(e) + "\n " + t + a("^");
				}
				return " " + i(r) + o(e);
			}).join("\n");
		}
		toString() {
			let e = this.showSourceCode();
			return e &&= "\n\n" + e + "\n", this.name + ": " + this.message + e;
		}
	};
	t.exports = i, i.default = i;
})), Tr = /* @__PURE__ */ t(((e, t) => {
	var n = /[\t\n\f\r "#'()/;[\\\]{}]/, r = {
		after: "\n",
		beforeClose: "\n",
		beforeComment: "\n",
		beforeDecl: "\n",
		beforeOpen: " ",
		beforeRule: "\n",
		colon: ": ",
		commentLeft: " ",
		commentRight: " ",
		emptyBody: "",
		indent: "    ",
		semicolon: !1
	};
	function i(e) {
		return e[0].toUpperCase() + e.slice(1);
	}
	function a(e, t) {
		let r = "@" + t.name, i = t.params ? e.rawValue(t, "params") : "", a = t.raws.afterName;
		return a === void 0 ? a = i ? " " : "" : a === "" && i && !n.test(i[0]) && (a = " "), r + a + i;
	}
	function o(e) {
		if (!e.prop.startsWith("--")) return !1;
		let t = e.raws.before;
		return t === void 0 || !/[^\s;]$/.test(t);
	}
	function s(e, t, n) {
		let r = n.nodes, i = r.length - 1;
		for (; i > 0 && r[i].type === "comment";) --i;
		let a = e.raw(n, "semicolon"), s = n.type === "document";
		for (let e = r.length - 1; e >= 0; e--) {
			let n = r[e], c = i !== e || a;
			!c && e < r.length - 1 && (n.type === "atrule" && !n.nodes || n.type === "decl" && o(n)) && (c = !0), t.push({
				document: s,
				node: n,
				semicolon: c
			});
		}
	}
	function c(e, t, n, r) {
		let i = e.raw(n, "between", "beforeOpen");
		e.builder(r + i + "{", n, "start");
		let a = n.nodes && n.nodes.length, o = () => {
			let t = a ? e.raw(n, "after") : e.raw(n, "after", "emptyBody");
			t && e.builder(t), e.builder("}", n, "end"), n.type === "rule" && n.raws.ownSemicolon && e.builder(n.raws.ownSemicolon, n, "end");
		};
		a ? (t.push(o), s(e, t, n)) : o();
	}
	var l = class e {
		constructor(e) {
			this.builder = e;
		}
		atrule(e, t) {
			let n = a(this, e);
			if (e.nodes) this.block(e, n);
			else {
				let r = (e.raws.between || "") + (t ? ";" : "");
				this.builder(n + r, e);
			}
		}
		beforeAfter(e, t) {
			let n;
			n = e.type === "decl" ? this.raw(e, null, "beforeDecl") : e.type === "comment" ? this.raw(e, null, "beforeComment") : t === "before" ? this.raw(e, null, "beforeRule") : this.raw(e, null, "beforeClose");
			let r = e.parent, i = 0;
			for (; r && r.type !== "root";) i += 1, r = r.parent;
			if (n.includes("\n")) {
				let t = this.raw(e, null, "indent");
				if (t.length) for (let e = 0; e < i; e++) n += t;
			}
			return n;
		}
		block(e, t) {
			let n = this.raw(e, "between", "beforeOpen");
			this.builder(t + n + "{", e, "start");
			let r;
			e.nodes && e.nodes.length ? (this.body(e), r = this.raw(e, "after")) : r = this.raw(e, "after", "emptyBody"), r && this.builder(r), this.builder("}", e, "end");
		}
		body(t) {
			let n = e.prototype, r = [
				"atrule",
				"block",
				"body",
				"rule",
				"stringify"
			].every((e) => this[e] === n[e]), i = [];
			for (s(this, i, t); i.length > 0;) {
				let e = i.pop();
				if (typeof e == "function") {
					e();
					continue;
				}
				let t = e.node, n = this.raw(t, "before");
				n && this.builder(n), r && t.type === "rule" ? c(this, i, t, this.rawValue(t, "selector")) : r && t.type === "atrule" && t.nodes ? c(this, i, t, a(this, t)) : this.stringify(t, e.semicolon);
			}
		}
		comment(e) {
			let t = this.raw(e, "left", "commentLeft"), n = this.raw(e, "right", "commentRight");
			this.builder("/*" + t + e.text + n + "*/", e);
		}
		decl(e, t) {
			let n = e.raws, r = this.raw(e, "between", "colon"), i = e.prop + r + this.rawValue(e, "value");
			e.important && (i += n.important || " !important"), t && (i += ";"), this.builder(i, e);
		}
		document(e) {
			this.body(e);
		}
		raw(e, t, n) {
			let a;
			if (n ||= t, t && (a = e.raws[t], a !== void 0)) return a;
			let o = e.parent;
			if (n === "before" && (!o || o.type === "root" && o.first === e || o && o.type === "document")) return "";
			if (!o) return r[n];
			let s = e.root(), c = s.rawCache ||= {};
			if (c[n] !== void 0) return c[n];
			if (n === "before" || n === "after") return this.beforeAfter(e, n);
			{
				let r = "raw" + i(n);
				this[r] ? a = this[r](s, e) : s.walk((e) => {
					if (a = e.raws[t], a !== void 0) return !1;
				});
			}
			return a === void 0 && (a = r[n]), c[n] = a, a;
		}
		rawBeforeClose(e) {
			let t;
			return e.walk((e) => {
				if (e.nodes && e.nodes.length > 0 && e.raws.after !== void 0) return t = e.raws.after, t.includes("\n") && (t = t.replace(/[^\n]+$/, "")), !1;
			}), t &&= t.replace(/\S/g, ""), t;
		}
		rawBeforeComment(e, t) {
			let n;
			return e.walkComments((e) => {
				if (e.raws.before !== void 0) return n = e.raws.before, n.includes("\n") && (n = n.replace(/[^\n]+$/, "")), !1;
			}), n === void 0 ? n = this.raw(t, null, "beforeDecl") : n &&= n.replace(/\S/g, ""), n;
		}
		rawBeforeDecl(e, t) {
			let n;
			return e.walkDecls((e) => {
				if (e.raws.before !== void 0) return n = e.raws.before, n.includes("\n") && (n = n.replace(/[^\n]+$/, "")), !1;
			}), n === void 0 ? n = this.raw(t, null, "beforeRule") : n &&= n.replace(/\S/g, ""), n;
		}
		rawBeforeOpen(e) {
			let t;
			return e.walk((e) => {
				if (e.type !== "decl" && (t = e.raws.between, t !== void 0)) return !1;
			}), t;
		}
		rawBeforeRule(e) {
			let t;
			return e.walk((n) => {
				if (n.nodes && (n.parent !== e || e.first !== n) && n.raws.before !== void 0) return t = n.raws.before, t.includes("\n") && (t = t.replace(/[^\n]+$/, "")), !1;
			}), t &&= t.replace(/\S/g, ""), t;
		}
		rawColon(e) {
			let t;
			return e.walkDecls((e) => {
				if (e.raws.between !== void 0) return t = e.raws.between.replace(/[^\s:]/g, ""), !1;
			}), t;
		}
		rawEmptyBody(e) {
			let t;
			return e.walk((e) => {
				if (e.nodes && e.nodes.length === 0 && (t = e.raws.after, t !== void 0)) return !1;
			}), t;
		}
		rawIndent(e) {
			if (e.raws.indent) return e.raws.indent;
			let t;
			return e.walk((n) => {
				let r = n.parent;
				if (r && r !== e && r.parent && r.parent === e && n.raws.before !== void 0) {
					let e = n.raws.before.split("\n");
					return t = e[e.length - 1], t = t.replace(/\S/g, ""), !1;
				}
			}), t;
		}
		rawSemicolon(e) {
			let t;
			return e.walk((e) => {
				if (e.nodes && e.nodes.length && e.last.type === "decl" && (t = e.raws.semicolon, t !== void 0)) return !1;
			}), t;
		}
		rawValue(e, t) {
			let n = e[t], r = e.raws[t];
			return r && r.value === n ? r.raw : n;
		}
		root(e) {
			!(e.parent && e.parent.type === "document") && e.source && e.source.input.hasBOM && this.builder("﻿", e, "start"), this.body(e), e.raws.after && this.builder(e.raws.after);
		}
		rule(e) {
			this.block(e, this.rawValue(e, "selector")), e.raws.ownSemicolon && this.builder(e.raws.ownSemicolon, e, "end");
		}
		stringify(e, t) {
			/* c8 ignore start */
			if (!this[e.type]) throw Error("Unknown AST node type " + e.type + ". Maybe you need to change PostCSS stringifier.");
			/* c8 ignore stop */
			this[e.type](e, t);
		}
	};
	t.exports = l, l.default = l;
})), Er = /* @__PURE__ */ t(((e, t) => {
	var n = Tr(), r = /(<)(\/?style\b)/gi, i = /(<)(!--)/g;
	function a(e) {
		return e.includes("<") ? e.replace(r, "\\3c $2").replace(i, "\\3c $2") : e;
	}
	function o(e, t, n) {
		let r = [], i = 0, a = 0;
		for (let o = 0; o < e.length; o += 3) {
			let s = a, c = i + e[o].length;
			for (; i < c;) t[i] === n[a] ? (i += 1, a += 1) : (i += 1, a += 4);
			r.push(n.slice(s, a));
		}
		return r;
	}
	var s = class extends n {
		escapeHTML(e) {
			let t = this.builder, n, r;
			if (this.builder = (e, i, a) => {
				n ? (r += e, n.push(e, i, a)) : e.includes("<") ? (r = e, n = [
					e,
					i,
					a
				]) : t(e, i, a);
			}, e(), this.builder = t, !n) return;
			let i = a(r);
			if (i === r) for (let e = 0; e < n.length; e += 3) t(n[e], n[e + 1], n[e + 2]);
			else {
				let e = o(n, r, i);
				for (let r = 0; r < n.length; r += 3) t(e[r / 3], n[r + 1], n[r + 2]);
			}
		}
		root(e) {
			e.parent && e.parent.type === "document" ? (this.escapeHTML(() => this.body(e)), e.raws.after && this.builder(e.raws.after)) : this.escapeHTML(() => super.root(e));
		}
	};
	function c(e, t) {
		let n = new s(t);
		e.type === "root" || e.type === "document" ? n.stringify(e) : n.escapeHTML(() => n.stringify(e));
	}
	t.exports = c, c.default = c;
})), Dr = /* @__PURE__ */ t(((e, t) => {
	t.exports.isClean = Symbol("isClean"), t.exports.my = Symbol("my");
})), Or = /* @__PURE__ */ t(((e, t) => {
	var n = wr(), r = Tr(), i = Er(), { isClean: a, my: o } = Dr();
	function s(e, t) {
		let n = new e.constructor(), r = [[
			e,
			n,
			t
		]];
		for (; r.length > 0;) {
			let [e, t, n] = r.pop();
			for (let i in e) {
				if (!Object.prototype.hasOwnProperty.call(e, i) || i === "proxyCache") continue;
				let a = e[i], o = typeof a;
				if (i === "parent" && o === "object") n && (t[i] = n);
				else if (i === "source") t[i] = a;
				else if (Array.isArray(a)) {
					let e = [];
					t[i] = e;
					for (let n of a) {
						let i = new n.constructor();
						e.push(i), r.push([
							n,
							i,
							t
						]);
					}
				} else {
					if (o === "object" && a !== null) {
						let e = new a.constructor();
						r.push([
							a,
							e,
							void 0
						]), a = e;
					}
					t[i] = a;
				}
			}
		}
		return n;
	}
	function c(e, t) {
		if (t && t.offset !== void 0) return t.offset;
		let n = 1, r = 1, i = 0;
		for (let a = 0; a < e.length; a++) {
			if (r === t.line && n === t.column) {
				i = a;
				break;
			}
			e[a] === "\n" ? (n = 1, r += 1) : n += 1;
		}
		return i;
	}
	var l = class e {
		get proxyOf() {
			return this;
		}
		constructor(e = {}) {
			this.raws = {}, this[a] = !1, this[o] = !0;
			for (let t of Object.keys(e)) if (t !== "__proto__") {
				if (t === "nodes") {
					this.nodes = [];
					for (let n of e[t]) typeof n.clone == "function" && n.parent ? this.append(n.clone()) : this.append(n);
				} else this[t] = e[t];
			}
		}
		addToError(e) {
			if (e.postcssNode = this, e.stack && this.source && /\n\s{4}at /.test(e.stack)) {
				let t = this.source;
				e.stack = e.stack.replace(/\n\s{4}at /, `$&${t.input.from}:${t.start.line}:${t.start.column}$&`);
			}
			return e;
		}
		after(e) {
			return this.parent.insertAfter(this, e), this;
		}
		assign(e = {}) {
			for (let t in e) this[t] = e[t];
			return this;
		}
		before(e) {
			return this.parent.insertBefore(this, e), this;
		}
		cleanRaws(e) {
			delete this.raws.before, delete this.raws.after, e || delete this.raws.between;
		}
		clone(e = {}) {
			let t = s(this);
			for (let n in e) t[n] = e[n];
			return t;
		}
		cloneAfter(e = {}) {
			let t = this.clone(e);
			return this.parent.insertAfter(this, t), t;
		}
		cloneBefore(e = {}) {
			let t = this.clone(e);
			return this.parent.insertBefore(this, t), t;
		}
		error(e, t = {}) {
			if (this.source) {
				let { end: n, start: r } = this.rangeBy(t);
				return this.source.input.error(e, {
					column: r.column,
					line: r.line
				}, {
					column: n.column,
					line: n.line
				}, t);
			}
			return new n(e);
		}
		getProxyProcessor() {
			return {
				get(e, t) {
					return t === "proxyOf" ? e : t === "root" ? () => e.root().toProxy() : e[t];
				},
				set(e, t, n) {
					return e[t] === n || (e[t] = n, (t === "prop" || t === "value" || t === "name" || t === "params" || t === "important" || 
					/* c8 ignore next */
					t === "text") && e.markDirty(), !0);
				}
			};
		}
		/* c8 ignore next 3 */
		markClean() {
			this[a] = !0;
		}
		markDirty() {
			if (this[a]) {
				this[a] = !1;
				let e = this;
				for (; e = e.parent;) e[a] = !1;
			}
		}
		next() {
			if (!this.parent) return;
			let e = this.parent.index(this);
			return this.parent.nodes[e + 1];
		}
		positionBy(e = {}) {
			let t = "document" in this.source.input ? this.source.input.document : this.source.input.css, n = {
				column: this.source.start.column,
				line: this.source.start.line,
				offset: c(t, this.source.start)
			};
			if (e.index) n = this.positionInside(e.index);
			else if (e.word) {
				let r = t.slice(c(t, this.source.start), this.rangeBy().end.offset).indexOf(e.word);
				r !== -1 && (n = this.positionInside(r));
			}
			return n;
		}
		positionInside(e) {
			let t = this.source.start.column, n = this.source.start.line, r = "document" in this.source.input ? this.source.input.document : this.source.input.css, i = c(r, this.source.start), a = i + e;
			for (let e = i; e < a; e++) r[e] === "\n" ? (t = 1, n += 1) : t += 1;
			return {
				column: t,
				line: n,
				offset: a
			};
		}
		prev() {
			if (!this.parent) return;
			let e = this.parent.index(this);
			return this.parent.nodes[e - 1];
		}
		rangeBy(e = {}) {
			let t = "document" in this.source.input ? this.source.input.document : this.source.input.css, n = {
				column: this.source.start.column,
				line: this.source.start.line,
				offset: c(t, this.source.start)
			}, r = this.source.end ? {
				column: this.source.end.column + 1,
				line: this.source.end.line,
				offset: typeof this.source.end.offset == "number" ? this.source.end.offset : c(t, this.source.end) + 1
			} : {
				column: n.column + 1,
				line: n.line,
				offset: n.offset + 1
			};
			if (e.word) {
				let i = t.slice(c(t, this.source.start), r.offset).indexOf(e.word);
				i !== -1 && (n = this.positionInside(i), r = this.positionInside(i + e.word.length));
			} else e.start ? n = {
				column: e.start.column,
				line: e.start.line,
				offset: c(t, e.start)
			} : typeof e.index == "number" && (n = this.positionInside(e.index)), e.end ? r = {
				column: e.end.column,
				line: e.end.line,
				offset: c(t, e.end)
			} : typeof e.endIndex == "number" ? r = this.positionInside(e.endIndex) : typeof e.index == "number" && (r = this.positionInside(e.index + 1));
			return (r.line < n.line || r.line === n.line && r.column <= n.column) && (r = {
				column: n.column + 1,
				line: n.line,
				offset: n.offset + 1
			}), {
				end: r,
				start: n
			};
		}
		raw(e, t) {
			return new r().raw(this, e, t);
		}
		remove() {
			return this.parent && this.parent.removeChild(this), this.parent = void 0, this;
		}
		replaceWith(...e) {
			if (this.parent) {
				let t = this, n = !1;
				for (let r of e) r === this ? n = !0 : n ? (this.parent.insertAfter(t, r), t = r) : this.parent.insertBefore(t, r);
				n || this.remove();
			}
			return this;
		}
		root() {
			let e = this;
			for (; e.parent && e.parent.type !== "document";) e = e.parent;
			return e;
		}
		toJSON(t, n) {
			let r = n == null;
			n ||= /* @__PURE__ */ new Map();
			let i = [], a = [[
				this,
				i,
				0
			]];
			for (let t = 0; t < a.length; t++) {
				let [r, i, o] = a[t], s = {};
				i[o] = s;
				for (let t in r) {
					if (!Object.prototype.hasOwnProperty.call(r, t) || t === "parent" || t === "proxyCache") continue;
					let i = r[t];
					if (Array.isArray(i)) {
						let r = [];
						s[t] = r;
						for (let t = 0; t < i.length; t++) {
							let o = i[t];
							typeof o == "object" && o.toJSON ? o.toJSON === e.prototype.toJSON ? a.push([
								o,
								r,
								t
							]) : r[t] = o.toJSON(null, n) : r[t] = o;
						}
					} else if (typeof i == "object" && i.toJSON) i.toJSON === e.prototype.toJSON ? a.push([
						i,
						s,
						t
					]) : s[t] = i.toJSON(null, n);
					else if (t === "source") {
						if (i == null) continue;
						let e = n.get(i.input);
						e ?? (e = n.size, n.set(i.input, e)), s[t] = {
							end: i.end,
							inputId: e,
							start: i.start
						};
					} else s[t] = i;
				}
			}
			let o = i[0];
			return r && (o.inputs = [...n.keys()].map((e) => e.toJSON())), o;
		}
		toProxy() {
			return this.proxyCache ||= new Proxy(this, this.getProxyProcessor()), this.proxyCache;
		}
		toString(e = i) {
			e.stringify && (e = e.stringify);
			let t = "";
			return e(this, (e) => {
				t += e;
			}), t;
		}
		warn(e, t, n = {}) {
			let r = { node: this };
			for (let e in n) r[e] = n[e];
			return e.warn(t, r);
		}
	};
	t.exports = l, l.default = l;
})), kr = /* @__PURE__ */ t(((e, t) => {
	var n = Or(), r = class extends n {
		constructor(e) {
			super(e), this.type = "comment";
		}
	};
	t.exports = r, r.default = r;
})), Ar = /* @__PURE__ */ t(((e, t) => {
	var n = Or(), r = class extends n {
		get variable() {
			return this.prop.startsWith("--") || this.prop[0] === "$";
		}
		constructor(e) {
			e && e.value !== void 0 && typeof e.value != "string" && (e = {
				...e,
				value: String(e.value)
			}), super(e), this.type = "decl";
		}
	};
	t.exports = r, r.default = r;
})), Z = /* @__PURE__ */ t(((e, t) => {
	var n = kr(), r = Ar(), i = Or(), { isClean: a, my: o } = Dr(), s, c, l, u;
	function d(e) {
		let t = e.slice();
		for (; t.length > 0;) {
			let e = t.pop();
			if (delete e.source, e.nodes) {
				e.nodes = e.nodes.slice();
				for (let n of e.nodes) t.push(n);
			}
		}
		return e.slice();
	}
	function f(e) {
		let t = [e];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e[a] = !1, e.proxyOf.nodes) for (let n of e.proxyOf.nodes) t.push(n);
		}
	}
	var p = class e extends i {
		get first() {
			if (this.proxyOf.nodes) return this.proxyOf.nodes[0];
		}
		get last() {
			if (this.proxyOf.nodes) return this.proxyOf.nodes[this.proxyOf.nodes.length - 1];
		}
		append(...e) {
			for (let t of e) {
				let e = this.normalize(t, this.last);
				for (let t of e) this.proxyOf.nodes.push(t);
			}
			return this.markDirty(), this;
		}
		cleanRaws(t) {
			let n = [this];
			for (; n.length > 0;) {
				let r = n.pop();
				if (r !== this && r.cleanRaws !== e.prototype.cleanRaws) {
					r.cleanRaws(t);
					continue;
				}
				if (i.prototype.cleanRaws.call(r, t), r.nodes) for (let e of r.nodes) n.push(e);
			}
		}
		each(e) {
			if (!this.proxyOf.nodes) return;
			let t = this.getIterator(), n, r;
			for (; this.indexes[t] < this.proxyOf.nodes.length && (n = this.indexes[t], r = e(this.proxyOf.nodes[n], n), r !== !1);) this.indexes[t] += 1;
			return delete this.indexes[t], r;
		}
		every(e) {
			return this.nodes.every(e);
		}
		getIterator() {
			this.lastEach ||= 0, this.indexes ||= {}, this.lastEach += 1;
			let e = this.lastEach;
			return this.indexes[e] = 0, e;
		}
		getProxyProcessor() {
			return {
				get(e, t) {
					return t === "proxyOf" ? e : e[t] ? t === "each" || typeof t == "string" && t.startsWith("walk") ? (...n) => e[t](...n.map((e) => typeof e == "function" ? (t, n) => e(t.toProxy(), n) : e)) : t === "every" || t === "some" ? (n) => e[t]((e, ...t) => n(e.toProxy(), ...t)) : t === "root" ? () => e.root().toProxy() : t === "nodes" ? e.nodes.map((e) => e.toProxy()) : t === "first" || t === "last" ? e[t].toProxy() : e[t] : e[t];
				},
				set(e, t, n) {
					return e[t] === n || (e[t] = n, (t === "name" || t === "params" || t === "selector") && e.markDirty(), !0);
				}
			};
		}
		index(e) {
			return typeof e == "number" ? e : (e.proxyOf && (e = e.proxyOf), this.proxyOf.nodes.indexOf(e));
		}
		insertAfter(e, t) {
			let n = this.index(e), r = this.normalize(t, this.proxyOf.nodes[n]).reverse();
			n = this.index(e);
			for (let e of r) this.proxyOf.nodes.splice(n + 1, 0, e);
			let i;
			for (let e in this.indexes) i = this.indexes[e], n < i && (this.indexes[e] = i + r.length);
			return this.markDirty(), this;
		}
		insertBefore(e, t) {
			let n = this.index(e), r = n === 0 && "prepend", i = this.normalize(t, this.proxyOf.nodes[n], r).reverse();
			n = this.index(e);
			for (let e of i) this.proxyOf.nodes.splice(n, 0, e);
			let a;
			for (let e in this.indexes) a = this.indexes[e], n <= a && (this.indexes[e] = a + i.length);
			return this.markDirty(), this;
		}
		normalize(t, i) {
			if (typeof t == "string") t = d(c(t).nodes);
			else if (t === void 0) t = [];
			else if (Array.isArray(t)) {
				t = t.slice(0);
				for (let e of t) e.parent && e.parent.removeChild(e, "ignore");
			} else if (t.type === "root" && this.type !== "document") {
				t = t.nodes.slice(0);
				for (let e of t) e.parent && e.parent.removeChild(e, "ignore");
			} else if (t.type) t = [t];
			else if (t.prop) {
				if (t.value === void 0) throw Error("Value field is missed in node creation");
				typeof t.value != "string" && (t.value = String(t.value)), t = [new r(t)];
			} else if (t.selector || t.selectors) t = [new u(t)];
			else if (t.name) t = [new s(t)];
			else if (t.text) t = [new n(t)];
			else throw Error("Unknown node type in node creation");
			return t.map((t) => (t[o] || e.rebuild(t), t = t.proxyOf, t.parent && t.parent.removeChild(t), t[a] && f(t), t.raws || (t.raws = {}), t.raws.before === void 0 && i && i.raws.before !== void 0 && (t.raws.before = i.raws.before.replace(/\S/g, "")), t.parent = this.proxyOf, t));
		}
		prepend(...e) {
			e = e.reverse();
			for (let t of e) {
				let e = this.normalize(t, this.first, "prepend").reverse();
				for (let t of e) this.proxyOf.nodes.unshift(t);
				for (let t in this.indexes) this.indexes[t] = this.indexes[t] + e.length;
			}
			return this.markDirty(), this;
		}
		push(e) {
			return e.parent = this, this.proxyOf.nodes.push(e), this;
		}
		removeAll() {
			for (let e of this.proxyOf.nodes) e.parent = void 0;
			return this.proxyOf.nodes = [], this.markDirty(), this;
		}
		removeChild(e) {
			e = this.index(e), this.proxyOf.nodes[e].parent = void 0, this.proxyOf.nodes.splice(e, 1);
			let t;
			for (let n in this.indexes) t = this.indexes[n], t >= e && (this.indexes[n] = t - 1);
			return this.markDirty(), this;
		}
		replaceValues(e, t, n) {
			return n || (n = t, t = {}), this.walkDecls((r) => {
				(!t.props || t.props.includes(r.prop)) && (!t.fast || r.value.includes(t.fast)) && (r.value = r.value.replace(e, n));
			}), this.markDirty(), this;
		}
		some(e) {
			return this.nodes.some(e);
		}
		walk(e) {
			if (!this.proxyOf.nodes) return;
			let t = [{
				iterator: this.getIterator(),
				node: this.proxyOf
			}];
			for (; t.length > 0;) {
				let { iterator: n, node: r } = t[t.length - 1], i = r.indexes[n];
				if (i >= r.proxyOf.nodes.length) {
					delete r.indexes[n], t.pop();
					let e = t[t.length - 1];
					e && (e.node.indexes[e.iterator] += 1);
					continue;
				}
				let a = r.proxyOf.nodes[i], o;
				try {
					o = e(a, i);
				} catch (e) {
					throw a.addToError(e);
				}
				if (o === !1) {
					for (let e of t) delete e.node.indexes[e.iterator];
					return !1;
				}
				a.walk && a.proxyOf.nodes ? t.push({
					iterator: a.getIterator(),
					node: a
				}) : r.indexes[n] += 1;
			}
		}
		walkAtRules(e, t) {
			return t ? e instanceof RegExp ? this.walk((n, r) => {
				if (n.type === "atrule" && e.test(n.name)) return t(n, r);
			}) : this.walk((n, r) => {
				if (n.type === "atrule" && n.name === e) return t(n, r);
			}) : (t = e, this.walk((e, n) => {
				if (e.type === "atrule") return t(e, n);
			}));
		}
		walkComments(e) {
			return this.walk((t, n) => {
				if (t.type === "comment") return e(t, n);
			});
		}
		walkDecls(e, t) {
			return t ? e instanceof RegExp ? this.walk((n, r) => {
				if (n.type === "decl" && e.test(n.prop)) return t(n, r);
			}) : this.walk((n, r) => {
				if (n.type === "decl" && n.prop === e) return t(n, r);
			}) : (t = e, this.walk((e, n) => {
				if (e.type === "decl") return t(e, n);
			}));
		}
		walkRules(e, t) {
			return t ? e instanceof RegExp ? this.walk((n, r) => {
				if (n.type === "rule" && e.test(n.selector)) return t(n, r);
			}) : this.walk((n, r) => {
				if (n.type === "rule" && n.selector === e) return t(n, r);
			}) : (t = e, this.walk((e, n) => {
				if (e.type === "rule") return t(e, n);
			}));
		}
	};
	/* c8 ignore start */
	p.registerParse = (e) => {
		c = e;
	}, p.registerRule = (e) => {
		u = e;
	}, p.registerAtRule = (e) => {
		s = e;
	}, p.registerRoot = (e) => {
		l = e;
	}, t.exports = p, p.default = p, p.rebuild = (e) => {
		let t = [e];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e.type === "atrule" ? Object.setPrototypeOf(e, s.prototype) : e.type === "rule" ? Object.setPrototypeOf(e, u.prototype) : e.type === "decl" ? Object.setPrototypeOf(e, r.prototype) : e.type === "comment" ? Object.setPrototypeOf(e, n.prototype) : e.type === "root" && Object.setPrototypeOf(e, l.prototype), e[o] = !0, e.nodes) for (let n of e.nodes) t.push(n);
		}
	};
})), jr = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), r = class extends n {
		constructor(e) {
			super(e), this.type = "atrule";
		}
		append(...e) {
			return this.proxyOf.nodes || (this.nodes = []), super.append(...e);
		}
		prepend(...e) {
			return this.proxyOf.nodes || (this.nodes = []), super.prepend(...e);
		}
	};
	t.exports = r, r.default = r, n.registerAtRule(r);
})), Mr = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), r, i, a = class extends n {
		constructor(e) {
			super({
				type: "document",
				...e
			}), this.nodes ||= [];
		}
		toResult(e = {}) {
			return new r(new i(), this, e).stringify();
		}
	};
	a.registerLazyResult = (e) => {
		r = e;
	}, a.registerProcessor = (e) => {
		i = e;
	}, t.exports = a, a.default = a;
})), Nr = /* @__PURE__ */ t(((e, t) => {
	t.exports = {
		nanoid: (e = 21) => {
			let t = "", n = e | 0;
			for (; n-- > 0;) t += "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict"[Math.random() * 64 | 0];
			return t;
		},
		customAlphabet: (e, t = 21) => (n = t) => {
			let r = "", i = n | 0;
			for (; i-- > 0;) r += e[Math.random() * e.length | 0];
			return r;
		}
	};
})), Pr = /* @__PURE__ */ t(((e, t) => {
	var { existsSync: n, readFileSync: r, realpathSync: i } = X(), { dirname: a, isAbsolute: o, join: s, relative: c, sep: l } = X(), { SourceMapConsumer: u, SourceMapGenerator: d } = X();
	function f(e) {
		try {
			return i(e);
		} catch {
			return e;
		}
	}
	function p(e) {
		/* c8 ignore next 2 */
		return Buffer ? Buffer.from(e, "base64").toString() : window.atob(e);
	}
	var m = class {
		constructor(e, t) {
			if (t.map === !1) return;
			t.unsafeMap && (this.unsafeMap = !0), this.loadAnnotation(e), this.inline = this.startWith(this.annotation, "data:");
			let n = t.map ? t.map.prev : void 0, r = this.loadMap(t.from, n);
			!this.mapFile && t.from && (this.mapFile = t.from), this.mapFile && (this.root = a(this.mapFile)), r && (this.text = r);
		}
		consumer() {
			return this.consumerCache ||= new u(this.json || this.text), this.consumerCache;
		}
		decodeInline(e) {
			let t = /^data:application\/json;charset=utf-?8;base64,/, n = /^data:application\/json;base64,/, r = e.match(/^data:application\/json;charset=utf-?8,/) || e.match(/^data:application\/json,/);
			if (r) return decodeURIComponent(e.substr(r[0].length));
			let i = e.match(t) || e.match(n);
			if (i) return p(e.substr(i[0].length));
			let a = e.slice(22);
			throw a = a.slice(0, a.indexOf(",")), Error("Unsupported source map encoding " + a);
		}
		getAnnotationURL(e) {
			return e.replace(/^\/\*\s*# sourceMappingURL=/, "").trim();
		}
		isMap(e) {
			return typeof e == "object" ? typeof e.mappings == "string" || typeof e._mappings == "string" || Array.isArray(e.sections) : !1;
		}
		loadAnnotation(e) {
			let t = e.match(/\/\*\s*# sourceMappingURL=/g);
			if (!t) return;
			let n = e.lastIndexOf(t.pop()), r = e.indexOf("*/", n);
			n > -1 && r > -1 && (this.annotation = this.getAnnotationURL(e.substring(n, r)));
		}
		loadFile(e, t, i) {
			if (!i && !this.unsafeMap) {
				if (!/\.map$/i.test(e) || !t) return;
				let n = c(f(a(t)), f(e));
				if (n === ".." || n.startsWith(".." + l) || o(n)) return;
			}
			if (this.root = a(e), n(e)) return this.mapFile = e, r(e, "utf-8").toString().trim();
		}
		loadMap(e, t) {
			if (t === !1) return !1;
			if (t) {
				if (typeof t == "string") return t;
				if (typeof t == "function") {
					let n = t(e);
					if (n) {
						let t = this.loadFile(n, e, !0);
						if (!t) throw Error("Unable to load previous source map: " + n.toString());
						return t;
					}
				} else if (t instanceof u) return d.fromSourceMap(t).toString();
				else if (t instanceof d) return t.toString();
				else if (this.isMap(t)) return JSON.stringify(t);
				else throw Error("Unsupported previous source map format: " + t.toString());
			} else if (this.inline) return this.decodeInline(this.annotation);
			else if (this.annotation) {
				let t = this.annotation;
				e && (t = s(a(e), t));
				let n = this.loadFile(t, e, !1);
				if (n) try {
					/* c8 ignore next 4 */
					this.json = JSON.parse(n.replace(/^\)]}'[^\n]*\n/, ""));
				} catch {
					return;
				}
				return n;
			}
		}
		startWith(e, t) {
			return e ? e.substr(0, t.length) === t : !1;
		}
		withContent() {
			return !!(this.consumer().sourcesContent && this.consumer().sourcesContent.length > 0);
		}
	};
	t.exports = m, m.default = m;
})), Fr = /* @__PURE__ */ t(((e, t) => {
	var { nanoid: n } = Nr(), { isAbsolute: r, resolve: i } = X(), { SourceMapConsumer: a, SourceMapGenerator: o } = X(), { fileURLToPath: s, pathToFileURL: c } = X(), l = wr(), u = Pr(), d = X(), f = Symbol("lineToIndexCache"), p = !!(a && o), m = !!(i && r);
	function h(e) {
		if (e[f]) return e[f];
		let t = e.css.split("\n"), n = Array(t.length), r = 0;
		for (let e = 0, i = t.length; e < i; e++) n[e] = r, r += t[e].length + 1;
		return e[f] = n, n;
	}
	var g = class {
		get from() {
			return this.file || this.id;
		}
		constructor(e, t = {}) {
			if (e == null || typeof e == "object" && !e.toString) throw Error(`PostCSS received ${e} instead of CSS string`);
			if (this.css = e.toString(), this.css[0] === "﻿" || this.css[0] === "￾" ? (this.hasBOM = !0, this.css = this.css.slice(1)) : this.hasBOM = !1, this.document = this.css, t.document && (this.document = t.document.toString()), t.from && (this.file = !m || /^\w+:\/\//.test(t.from) || r(t.from) ? t.from : i(t.from)), m && p) {
				let e = new u(this.css, t);
				if (e.text) {
					this.map = e;
					let t = e.consumer().file;
					!this.file && t && (this.file = this.mapResolve(t));
				}
			}
			this.file || (this.id = "<input css " + n(6) + ">"), this.map && (this.map.file = this.from);
		}
		error(e, t, n, r = {}) {
			let i, a, o, s, u;
			if (t && typeof t == "object") {
				let e = t, r = n;
				if (typeof e.offset == "number") {
					s = e.offset;
					let r = this.fromOffset(s);
					t = r.line, n = r.col;
				} else t = e.line, n = e.column, s = this.fromLineAndColumn(t, n);
				if (typeof r.offset == "number") {
					o = r.offset;
					let e = this.fromOffset(o);
					a = e.line, i = e.col;
				} else a = r.line, i = r.column, o = this.fromLineAndColumn(r.line, r.column);
			} else if (n) s = this.fromLineAndColumn(t, n);
			else {
				s = t;
				let e = this.fromOffset(s);
				t = e.line, n = e.col;
			}
			let d = this.origin(t, n, a, i);
			return u = d ? new l(e, d.endLine === void 0 ? d.line : {
				column: d.column,
				line: d.line
			}, d.endLine === void 0 ? d.column : {
				column: d.endColumn,
				line: d.endLine
			}, d.source, d.file, r.plugin) : new l(e, a === void 0 ? t : {
				column: n,
				line: t
			}, a === void 0 ? n : {
				column: i,
				line: a
			}, this.css, this.file, r.plugin), u.input = {
				column: n,
				endColumn: i,
				endLine: a,
				endOffset: o,
				line: t,
				offset: s,
				source: this.css
			}, this.file && (c && (u.input.url = c(this.file).toString()), u.input.file = this.file), u;
		}
		fromLineAndColumn(e, t) {
			return h(this)[e - 1] + t - 1;
		}
		fromOffset(e) {
			let t = h(this), n = t[t.length - 1], r = 0;
			if (e >= n) r = t.length - 1;
			else {
				let n = t.length - 2, i;
				for (; r < n;) if (i = r + (n - r >> 1), e < t[i]) n = i - 1;
				else if (e >= t[i + 1]) r = i + 1;
				else {
					r = i;
					break;
				}
			}
			return {
				col: e - t[r] + 1,
				line: r + 1
			};
		}
		mapResolve(e) {
			return /^\w+:\/\//.test(e) ? e : i(this.map.consumer().sourceRoot || this.map.root || ".", e);
		}
		origin(e, t, n, a) {
			if (!this.map) return !1;
			let o = this.map.consumer(), l = o.originalPositionFor({
				column: t - 1,
				line: e
			});
			if (!l.source) return !1;
			let u;
			if (typeof n == "number") {
				let e = o.originalPositionFor({
					column: a - 1,
					line: n
				});
				e.source && (u = e);
			}
			let d;
			d = r(l.source) ? c(l.source) : new URL(l.source, c(this.map.mapFile || i(".") + "/"));
			let f = {
				column: l.column + 1,
				endColumn: u && u.column + 1,
				endLine: u && u.line,
				line: l.line,
				url: d.toString()
			};
			if (d.protocol === "file:") {
				if (s) f.file = s(d);
				else
 /* c8 ignore next 2 */
				throw Error("file: protocol is not available in this PostCSS build");
			}
			let p = o.sourceContentFor(l.source);
			return p && (f.source = p), f;
		}
		toJSON() {
			let e = {};
			for (let t of [
				"hasBOM",
				"css",
				"file",
				"id"
			]) this[t] != null && (e[t] = this[t]);
			return this.map && (e.map = { ...this.map }, e.map.consumerCache && (e.map.consumerCache = void 0)), e;
		}
	};
	t.exports = g, g.default = g, d && d.registerInput && d.registerInput(g);
})), Q = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), r, i, a = class extends n {
		constructor(e) {
			super(e), this.type = "root", this.nodes ||= [];
		}
		normalize(e, t, n) {
			let r = /* @__PURE__ */ new Set();
			for (let t of Array.isArray(e) ? e : [e]) t && typeof t == "object" && !t.parent && t.raws && t.raws.before !== void 0 && r.add(t.raws);
			let i = super.normalize(e);
			if (t) {
				if (n === "prepend") this.nodes.length > 1 ? t.raws.before = this.nodes[1].raws.before : delete t.raws.before;
				else if (this.first !== t) for (let e of i) r.has(e.raws) || (e.raws.before = t.raws.before);
			}
			return i;
		}
		removeChild(e, t) {
			let n = this.index(e);
			return !t && n === 0 && this.nodes.length > 1 && (this.nodes[1].raws.before = this.nodes[n].raws.before), super.removeChild(e);
		}
		toResult(e = {}) {
			return new r(new i(), this, e).stringify();
		}
	};
	a.registerLazyResult = (e) => {
		r = e;
	}, a.registerProcessor = (e) => {
		i = e;
	}, t.exports = a, a.default = a, n.registerRoot(a);
})), Ir = /* @__PURE__ */ t(((e, t) => {
	var n = {
		comma(e) {
			return n.split(e, [","], !0);
		},
		space(e) {
			return n.split(e, [
				" ",
				"\n",
				"	"
			]);
		},
		split(e, t, n) {
			if (typeof e != "string") return [];
			let r = [], i = "", a = !1, o = 0, s = !1, c = "", l = !1, u = !1;
			for (let d = 0; d < e.length; d++) {
				let f = e[d];
				if (u) {
					i += f, f === "*" && e[d + 1] === "/" && (i += "/", d += 1, u = !1);
					continue;
				}
				if (l) l = !1;
				else if (f === "\\") l = !0;
				else if (s) f === c && (s = !1);
				else if (f === "\"" || f === "'") s = !0, c = f;
				else if (f === "/" && e[d + 1] === "*") {
					i += "/*", d += 1, u = !0;
					continue;
				} else f === "(" ? o += 1 : f === ")" ? o > 0 && --o : o === 0 && t.includes(f) && (a = !0);
				if (a) {
					let e = i.trim();
					(n || e !== "") && r.push(e), i = "", a = !1;
				} else i += f;
			}
			let d = i.trim();
			return (n || d !== "") && r.push(d), r;
		}
	};
	t.exports = n, n.default = n;
})), Lr = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), r = Ir(), i = class extends n {
		get selectors() {
			return r.comma(this.selector);
		}
		set selectors(e) {
			let t = this.selector ? this.selector.match(/,\s*/) : null, n = t ? t[0] : "," + this.raw("between", "beforeOpen");
			this.selector = e.join(n);
		}
		constructor(e) {
			super(e), this.type = "rule", this.nodes ||= [];
		}
	};
	t.exports = i, i.default = i, n.registerRule(i);
})), Rr = /* @__PURE__ */ t(((e, t) => {
	var n = jr(), r = kr(), i = Ar(), a = Fr(), o = Pr(), s = Q(), c = Lr();
	function l(e, t) {
		return e.inputs ? e.inputs.map((e) => {
			let t = {
				...e,
				__proto__: a.prototype
			};
			return t.map &&= {
				...t.map,
				__proto__: o.prototype
			}, t;
		}) : t;
	}
	function u(e, t, a) {
		let o = { ...e };
		if (delete o.inputs, delete o.nodes, o.source) {
			let { inputId: e, ...n } = o.source;
			o.source = n, e != null && (o.source.input = t[e]);
		}
		let l;
		if (o.type === "root") l = new s(o);
		else if (o.type === "decl") l = new i(o);
		else if (o.type === "rule") l = new c(o);
		else if (o.type === "comment") l = new r(o);
		else if (o.type === "atrule") l = new n(o);
		else throw Error("Unknown node type: " + e.type);
		if (a) {
			l.nodes = a;
			for (let e of a) e.parent = l;
		}
		return l;
	}
	function d(e, t) {
		if (Array.isArray(e)) return e.map((e) => d(e));
		let n, r = [{
			childIndex: 0,
			children: [],
			inputs: l(e, t),
			json: e
		}];
		for (; r.length > 0;) {
			let e = r[r.length - 1], t = e.json.nodes;
			if (t && e.childIndex < t.length) {
				let n = t[e.childIndex];
				e.childIndex += 1, r.push({
					childIndex: 0,
					children: [],
					inputs: l(n, e.inputs),
					json: n
				});
				continue;
			}
			r.pop();
			let i = u(e.json, e.inputs, t ? e.children : void 0);
			r.length > 0 ? r[r.length - 1].children.push(i) : n = i;
		}
		return n;
	}
	t.exports = d, d.default = d;
})), zr = /* @__PURE__ */ t(((e, t) => {
	var { dirname: n, relative: r, resolve: i, sep: a } = X(), { SourceMapConsumer: o, SourceMapGenerator: s } = X(), { pathToFileURL: c } = X(), l = Fr(), u = !!(o && s), d = !!(n && i && r && a);
	t.exports = class {
		constructor(e, t, n, r) {
			this.stringify = e, this.mapOpts = n.map || {}, this.root = t, this.opts = n, this.css = r, this.originalCSS = r, this.usesFileUrls = !this.mapOpts.from && this.mapOpts.absolute, this.memoizedFileURLs = /* @__PURE__ */ new Map(), this.memoizedPaths = /* @__PURE__ */ new Map(), this.memoizedURLs = /* @__PURE__ */ new Map();
		}
		addAnnotation() {
			let e;
			e = this.isInline() ? "data:application/json;base64," + this.toBase64(this.map.toString()) : typeof this.mapOpts.annotation == "string" ? this.mapOpts.annotation : typeof this.mapOpts.annotation == "function" ? this.mapOpts.annotation(this.opts.to, this.root) : this.outputFile() + ".map";
			let t = "\n";
			this.css.includes("\r\n") && (t = "\r\n"), this.css += t + "/*# sourceMappingURL=" + e + " */";
		}
		applyPrevMaps() {
			for (let e of this.previous()) {
				let t = this.toUrl(this.path(e.file)), r = e.root || n(e.file), i;
				this.mapOpts.sourcesContent === !1 ? (i = new o(e.text), i.sourcesContent && (i.sourcesContent = null)) : i = e.consumer(), this.map.applySourceMap(i, t, this.toUrl(this.path(r)));
			}
		}
		clearAnnotation() {
			if (this.mapOpts.annotation !== !1) {
				if (this.root) {
					let e;
					for (let t = this.root.nodes.length - 1; t >= 0; t--) e = this.root.nodes[t], e.type === "comment" && e.text.startsWith("# sourceMappingURL=") && this.root.removeChild(t);
				} else if (this.css) {
					let e = "", t = 0, n;
					for (; (n = this.css.indexOf("/*# sourceMappingURL=", t)) !== -1;) {
						let r = this.css.indexOf("*/", n + 21);
						if (r === -1) break;
						if (r + 2 === this.css.length || /[\t\n\f\r ]/.test(this.css[r + 2])) for (; n > t && (this.css[n - 1] === "\n" || this.css[n - 1] === "\r");) n--;
						e += this.css.slice(t, n), t = r + 2;
					}
					t > 0 && (this.css = e + this.css.slice(t));
				}
			}
		}
		generate() {
			if (this.clearAnnotation(), d && u && this.isMap()) return this.generateMap();
			{
				let e = "";
				return this.stringify(this.root, (t) => {
					e += t;
				}), [e];
			}
		}
		generateMap() {
			if (this.root) this.generateString();
			else if (this.previous().length === 1) {
				let e = this.previous()[0].consumer();
				e.file = this.outputFile(), this.map = s.fromSourceMap(e, { ignoreInvalidMapping: !0 });
			} else this.map = new s({
				file: this.outputFile(),
				ignoreInvalidMapping: !0
			}), this.map.addMapping({
				generated: {
					column: 0,
					line: 1
				},
				original: {
					column: 0,
					line: 1
				},
				source: this.opts.from ? this.toUrl(this.path(this.opts.from)) : "<no source>"
			});
			return this.isSourcesContent() && this.setSourcesContent(), this.root && this.previous().length > 0 && this.applyPrevMaps(), this.isAnnotation() && this.addAnnotation(), this.isInline() ? [this.css] : [this.css, this.map];
		}
		generateString() {
			this.css = "", this.map = new s({
				file: this.outputFile(),
				ignoreInvalidMapping: !0
			});
			let e = 1, t = 1, n = "<no source>", r = {
				generated: {
					column: 0,
					line: 0
				},
				original: {
					column: 0,
					line: 0
				},
				source: ""
			}, i, a;
			this.stringify(this.root, (o, s, c) => {
				if (this.css += o, s && c !== "end" && (r.generated.line = e, r.generated.column = t - 1, s.source && s.source.start ? (r.source = this.sourcePath(s), r.original.line = s.source.start.line, r.original.column = s.source.start.column - 1, this.map.addMapping(r)) : (r.source = n, r.original.line = 1, r.original.column = 0, this.map.addMapping(r))), a = o.match(/\n/g), a ? (e += a.length, i = o.lastIndexOf("\n"), t = o.length - i) : t += o.length, s && c !== "start") {
					let i = s.parent || { raws: {} };
					(!(s.type === "decl" || s.type === "atrule" && !s.nodes) || s !== i.last || i.raws.semicolon) && (s.source && s.source.end ? (r.source = this.sourcePath(s), r.original.line = s.source.end.line, r.original.column = s.source.end.column - 1, r.generated.line = e, r.generated.column = t - 2, this.map.addMapping(r)) : (r.source = n, r.original.line = 1, r.original.column = 0, r.generated.line = e, r.generated.column = t - 1, this.map.addMapping(r)));
				}
			});
		}
		isAnnotation() {
			return this.isInline() ? !0 : this.mapOpts.annotation === void 0 ? !this.previous().length || this.previous().some((e) => e.annotation) : this.mapOpts.annotation;
		}
		isInline() {
			if (this.mapOpts.inline !== void 0) return this.mapOpts.inline;
			let e = this.mapOpts.annotation;
			return e !== void 0 && e !== !0 ? !1 : !this.previous().length || this.previous().some((e) => e.inline);
		}
		isMap() {
			return this.opts.map === void 0 ? this.previous().length > 0 : !!this.opts.map;
		}
		isSourcesContent() {
			return this.mapOpts.sourcesContent === void 0 ? !this.previous().length || this.previous().some((e) => e.withContent()) : this.mapOpts.sourcesContent;
		}
		outputFile() {
			return this.opts.to ? this.path(this.opts.to) : this.opts.from ? this.path(this.opts.from) : "to.css";
		}
		path(e) {
			if (this.mapOpts.absolute || e.charCodeAt(0) === 60 || /^\w+:\/\//.test(e)) return e;
			let t = this.memoizedPaths.get(e);
			if (t) return t;
			let a = this.opts.to ? n(this.opts.to) : ".";
			typeof this.mapOpts.annotation == "string" && (a = n(i(a, this.mapOpts.annotation)));
			let o = r(a, e);
			return this.memoizedPaths.set(e, o), o;
		}
		previous() {
			if (!this.previousMaps) {
				if (this.previousMaps = [], this.root) this.root.walk((e) => {
					if (e.source && e.source.input.map) {
						let t = e.source.input.map;
						this.previousMaps.includes(t) || this.previousMaps.push(t);
					}
				});
				else {
					let e = new l(this.originalCSS, this.opts);
					e.map && this.previousMaps.push(e.map);
				}
			}
			return this.previousMaps;
		}
		setSourcesContent() {
			let e = {};
			if (this.root) this.root.walk((t) => {
				if (t.source) {
					let n = t.source.input.from;
					if (n && !e[n]) {
						e[n] = !0;
						let r = this.usesFileUrls ? this.toFileUrl(n) : this.toUrl(this.path(n));
						this.map.setSourceContent(r, t.source.input.css);
					}
				}
			});
			else if (this.css) {
				let e = this.opts.from ? this.toUrl(this.path(this.opts.from)) : "<no source>";
				this.map.setSourceContent(e, this.css);
			}
		}
		sourcePath(e) {
			return this.mapOpts.from ? this.toUrl(this.mapOpts.from) : this.usesFileUrls ? this.toFileUrl(e.source.input.from) : this.toUrl(this.path(e.source.input.from));
		}
		toBase64(e) {
			return Buffer ? Buffer.from(e).toString("base64") : window.btoa(unescape(encodeURIComponent(e)));
		}
		toFileUrl(e) {
			let t = this.memoizedFileURLs.get(e);
			if (t) return t;
			if (c) {
				let t = c(e).toString();
				return this.memoizedFileURLs.set(e, t), t;
			}
			throw Error("`map.absolute` option is not available in this PostCSS build");
		}
		toUrl(e) {
			let t = this.memoizedURLs.get(e);
			if (t) return t;
			a === "\\" && (e = e.replace(/\\/g, "/"));
			let n = encodeURI(e).replace(/[#?]/g, encodeURIComponent);
			return this.memoizedURLs.set(e, n), n;
		}
	};
})), Br = /* @__PURE__ */ t(((e, t) => {
	var n = /[\t\n\f\r "#'()/;[\\\]{}]/g, r = /[\t\n\f\r !"#'():;@[\\\]{}]|\/(?=\*)/g, i = /.[\r\n"'(/\\]/, a = /[\da-f]/i, o = /(^|[\t\n\f\r "'(),/:;[\]{}])url$/i, s = /[\t\n\f\r ]*["']/y;
	t.exports = function(e, t = {}) {
		let c = e.css.valueOf(), l = t.ignoreErrors, u, d, f, p, m, h, g, _, v = c.length, y = 0, b = [], ee = -1;
		function x() {
			return y;
		}
		function S(t) {
			throw e.error("Unclosed " + t, y);
		}
		function te() {
			return b.length === 0 && y >= v;
		}
		function ne(e) {
			if (b.length) return b.pop();
			if (y >= v) return;
			let t = e ? e.ignoreUnclosed : !1;
			switch (u = c.charCodeAt(y), u) {
				case 10:
				case 32:
				case 9:
				case 13:
				case 12:
					p = y;
					do
						p += 1, u = c.charCodeAt(p);
					while (u === 32 || u === 10 || u === 9 || u === 13 || u === 12);
					h = ["space", c.slice(y, p)], y = p - 1;
					break;
				case 91:
				case 93:
				case 123:
				case 125:
				case 58:
				case 59:
				case 41: {
					let e = String.fromCharCode(u);
					h = [
						e,
						e,
						y
					];
					break;
				}
				case 40:
					if (s.lastIndex = y + 1, o.test(c.substring(y - 4, y)) && !s.test(c)) {
						p = y;
						do {
							if (g = !1, p = c.indexOf(")", p + 1), p === -1) {
								if (l || t) {
									p = y;
									break;
								}
								S("bracket");
							}
							for (_ = p; c.charCodeAt(_ - 1) === 92;) --_, g = !g;
						} while (g);
						h = [
							"brackets",
							c.slice(y, p + 1),
							y,
							p
						], y = p;
					} else y <= ee ? h = [
						"(",
						"(",
						y
					] : (p = c.indexOf(")", y + 1), d = c.slice(y, p + 1), p === -1 || i.test(d) ? (ee = p === -1 ? v : p, h = [
						"(",
						"(",
						y
					]) : (h = [
						"brackets",
						d,
						y,
						p
					], y = p));
					break;
				case 39:
				case 34:
					m = u === 39 ? "'" : "\"", p = y;
					do {
						if (g = !1, p = c.indexOf(m, p + 1), p === -1) {
							if (l || t) {
								p = y + 1;
								break;
							}
							S("string");
						}
						for (_ = p; c.charCodeAt(_ - 1) === 92;) --_, g = !g;
					} while (g);
					h = [
						"string",
						c.slice(y, p + 1),
						y,
						p
					], y = p;
					break;
				case 64:
					n.lastIndex = y + 1, n.test(c), p = n.lastIndex === 0 ? c.length - 1 : n.lastIndex - 2, h = [
						"at-word",
						c.slice(y, p + 1),
						y,
						p
					], y = p;
					break;
				case 92:
					for (p = y, f = !0; c.charCodeAt(p + 1) === 92;) p += 1, f = !f;
					if (u = c.charCodeAt(p + 1), f && u !== 47 && u !== 32 && u !== 10 && u !== 9 && u !== 13 && u !== 12 && (p += 1, a.test(c.charAt(p)))) {
						for (; a.test(c.charAt(p + 1));) p += 1;
						c.charCodeAt(p + 1) === 32 && (p += 1);
					}
					h = [
						"word",
						c.slice(y, p + 1),
						y,
						p
					], y = p;
					break;
				default: u === 47 && c.charCodeAt(y + 1) === 42 ? (p = c.indexOf("*/", y + 2) + 1, p === 0 && (l || t ? p = c.length : S("comment")), h = [
					"comment",
					c.slice(y, p + 1),
					y,
					p
				], y = p) : (r.lastIndex = y + 1, r.test(c), p = r.lastIndex === 0 ? c.length - 1 : r.lastIndex - 2, h = [
					"word",
					c.slice(y, p + 1),
					y,
					p
				], y = p);
			}
			return y++, h;
		}
		function re(e) {
			b.push(e);
		}
		return {
			back: re,
			endOfFile: te,
			nextToken: ne,
			position: x
		};
	};
})), Vr = /* @__PURE__ */ t(((e, t) => {
	var n = jr(), r = kr(), i = Ar(), a = Q(), o = Lr(), s = Br(), c = {
		empty: !0,
		space: !0
	};
	function l(e) {
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t], r = n[3] || n[2];
			if (r) return r;
		}
	}
	function u(e, t, n) {
		let r = "";
		for (let i = t; i < n; i++) r += e[i][1];
		return r;
	}
	t.exports = class {
		constructor(e) {
			this.input = e, this.root = new a(), this.current = this.root, this.spaces = "", this.semicolon = !1, this.createTokenizer(), this.root.source = {
				input: e,
				start: {
					column: 1,
					line: 1,
					offset: 0
				}
			};
		}
		atrule(e) {
			let t = new n();
			t.name = e[1].slice(1), t.name === "" && this.unnamedAtrule(t, e), this.init(t, e[2]);
			let r, i, a, o = !1, s = !1, c = [], l = [];
			for (; !this.tokenizer.endOfFile();) {
				if (e = this.tokenizer.nextToken(), r = e[0], r === "(" || r === "[" ? l.push(r === "(" ? ")" : "]") : r === "{" && l.length > 0 ? l.push("}") : r === l[l.length - 1] && l.pop(), l.length === 0) {
					if (r === ";") {
						t.source.end = this.getPosition(e[2]), t.source.end.offset++, this.semicolon = !0;
						break;
					}
					if (r === "{") {
						s = !0;
						break;
					}
					if (r === "}") {
						if (c.length > 0) {
							for (a = c.length - 1, i = c[a]; i && i[0] === "space";) i = c[--a];
							i && (t.source.end = this.getPosition(i[3] || i[2]), t.source.end.offset++);
						}
						this.end(e);
						break;
					}
					c.push(e);
				} else c.push(e);
				if (this.tokenizer.endOfFile()) {
					o = !0;
					break;
				}
			}
			t.raws.between = this.spacesAndCommentsFromEnd(c), c.length ? (t.raws.afterName = this.spacesAndCommentsFromStart(c), this.raw(t, "params", c), o && (e = c[c.length - 1], t.source.end = this.getPosition(e[3] || e[2]), t.source.end.offset++, this.spaces = t.raws.between, t.raws.between = "")) : (t.raws.afterName = "", t.params = ""), s && (t.nodes = [], this.current = t);
		}
		checkMissedSemicolon(e) {
			let t = this.colon(e);
			if (t === !1) return;
			let n = 0, r;
			for (let i = t - 1; i >= 0 && (r = e[i], !(r[0] !== "space" && (n += 1, n === 2))); i--);
			throw this.input.error("Missed semicolon", r[0] === "word" ? r[3] + 1 : r[2]);
		}
		colon(e) {
			let t = 0, n, r, i;
			for (let [a, o] of e.entries()) {
				if (r = o, i = r[0], i === "(" && (t += 1), i === ")" && --t, t === 0 && i === ":") {
					if (!n) this.doubleColon(r);
					else if (n[0] === "word" && n[1] === "progid") continue;
					else return a;
				}
				n = r;
			}
			return !1;
		}
		comment(e) {
			let t = new r();
			this.init(t, e[2]), t.source.end = this.getPosition(e[3] || e[2]), t.source.end.offset++;
			let n = e[1].slice(2, -2);
			if (!n.trim()) t.text = "", t.raws.left = n, t.raws.right = "";
			else {
				let e = n.match(/^(\s*)([^]*\S)(\s*)$/);
				t.text = e[2], t.raws.left = e[1], t.raws.right = e[3];
			}
		}
		createTokenizer() {
			this.tokenizer = s(this.input);
		}
		decl(e, t) {
			let n = new i();
			this.init(n, e[0][2]);
			let r = e[e.length - 1];
			r[0] === ";" && (this.semicolon = !0, e.pop()), n.source.end = this.getPosition(r[3] || r[2] || l(e)), n.source.end.offset++;
			let a = 0;
			for (; e[a][0] !== "word";) a === e.length - 1 && this.unknownWord([e[a]]), a++;
			n.raws.before += u(e, 0, a), n.source.start = this.getPosition(e[a][2]);
			let o = a;
			for (; a < e.length;) {
				let t = e[a][0];
				if (t === ":" || t === "space" || t === "comment") break;
				a++;
			}
			n.prop = u(e, o, a);
			let s = a, c;
			for (; a < e.length && (c = e[a], a++, c[0] !== ":");) c[0] === "word" && /\w/.test(c[1]) && this.unknownWord([c]);
			n.raws.between = u(e, s, a), (n.prop[0] === "_" || n.prop[0] === "*") && (n.raws.before += n.prop[0], n.prop = n.prop.slice(1));
			let d = a;
			for (; a < e.length;) {
				let t = e[a][0];
				if (t !== "space" && t !== "comment") break;
				a++;
			}
			let f = e.slice(d, a);
			e = e.slice(a), this.precheckMissedSemicolon(e);
			for (let t = e.length - 1; t >= 0; t--) {
				if (c = e[t], c[1].toLowerCase() === "!important") {
					n.important = !0;
					let r = this.stringFrom(e, t);
					r = this.spacesFromEnd(e) + r, r !== " !important" && (n.raws.important = r);
					break;
				}
				if (c[1].toLowerCase() === "important") {
					let r = e.slice(0), i = "", a = !1;
					for (let e = t; e > 0; e--) {
						let t = r[e][0];
						if (a && t !== "space") break;
						let n = r.pop()[1];
						i = n + i;
						let o = n.trim();
						o.length > 0 && (a = o[0] === "!");
					}
					a && (n.important = !0, n.raws.important = i, e = r);
				}
				if (c[0] !== "space" && c[0] !== "comment") break;
			}
			e.some((e) => e[0] !== "space" && e[0] !== "comment") && (n.raws.between += f.map((e) => e[1]).join(""), f = []), this.raw(n, "value", f.concat(e), t), n.value.includes(":") && !t && this.checkMissedSemicolon(e);
		}
		doubleColon(e) {
			throw this.input.error("Double colon", { offset: e[2] }, { offset: e[2] + e[1].length });
		}
		emptyRule(e) {
			let t = new o();
			this.init(t, e[2]), t.selector = "", t.raws.between = "", this.current = t;
		}
		end(e) {
			this.current.nodes && this.current.nodes.length && (this.current.raws.semicolon = this.semicolon), this.semicolon = !1, this.current.raws.after = (this.current.raws.after || "") + this.spaces, this.spaces = "", this.current.parent ? (this.current.source.end = this.getPosition(e[2]), this.current.source.end.offset++, this.current = this.current.parent) : this.unexpectedClose(e);
		}
		endFile() {
			this.current.parent && this.unclosedBlock(), this.current.nodes && this.current.nodes.length && (this.current.raws.semicolon = this.semicolon), this.current.raws.after = (this.current.raws.after || "") + this.spaces, this.root.source.end = this.getPosition(this.tokenizer.position());
		}
		freeSemicolon(e) {
			if (this.spaces += e[1], this.current.nodes) {
				let t = this.current.nodes[this.current.nodes.length - 1];
				t && t.type === "rule" && !t.raws.ownSemicolon && (t.raws.ownSemicolon = this.spaces, this.spaces = "", t.source.end = this.getPosition(e[2]), t.source.end.offset++);
			}
		}
		getPosition(e) {
			let t = this.input.fromOffset(e);
			return {
				column: t.col,
				line: t.line,
				offset: e
			};
		}
		init(e, t) {
			this.current.push(e), e.source = {
				input: this.input,
				start: this.getPosition(t)
			}, e.raws.before = this.spaces, this.spaces = "", e.type !== "comment" && (this.semicolon = !1);
		}
		other(e) {
			let t = !1, n = null, r = !1, i = null, a = [], o = e[1].startsWith("--"), s = [], c = e;
			for (; c;) {
				if (n = c[0], s.push(c), n === "(" || n === "[") i ||= c, a.push(n === "(" ? ")" : "]");
				else if (o && r && n === "{") i ||= c, a.push("}");
				else if (a.length === 0) {
					if (n === ";") {
						if (r) {
							this.decl(s, o);
							return;
						}
						break;
					}
					if (n === "{") {
						this.rule(s);
						return;
					}
					if (n === "}") {
						this.tokenizer.back(s.pop()), t = !0;
						break;
					}
					n === ":" && (r = !0);
				} else n === a[a.length - 1] && (a.pop(), a.length === 0 && (i = null));
				c = this.tokenizer.nextToken();
			}
			if (this.tokenizer.endOfFile() && (t = !0), a.length > 0 && this.unclosedBracket(i), t && r) {
				if (!o) for (; s.length && (c = s[s.length - 1][0], c === "space" || c === "comment");) this.tokenizer.back(s.pop());
				this.decl(s, o);
			} else this.unknownWord(s);
		}
		parse() {
			let e;
			for (; !this.tokenizer.endOfFile();) switch (e = this.tokenizer.nextToken(), e[0]) {
				case "space":
					this.spaces += e[1];
					break;
				case ";":
					this.freeSemicolon(e);
					break;
				case "}":
					this.end(e);
					break;
				case "comment":
					this.comment(e);
					break;
				case "at-word":
					this.atrule(e);
					break;
				case "{":
					this.emptyRule(e);
					break;
				default: this.other(e);
			}
			this.endFile();
		}
		precheckMissedSemicolon() {}
		raw(e, t, n, r) {
			let i, a, o = n.length, s = "", l = "", u = !0, d, f;
			for (let e = 0; e < o; e += 1) i = n[e], a = i[0], a === "space" && e === o - 1 && !r ? u = !1 : a === "comment" ? (f = n[e - 1] ? n[e - 1][0] : "empty", d = n[e + 1] ? n[e + 1][0] : "empty", !c[f] && !c[d] ? l === "," ? u = !1 : (s += i[1], l = i[1].slice(-1)) : u = !1) : (s += i[1], l = i[1].slice(-1));
			if (!u) {
				let r = n.reduce((e, t) => e + t[1], "");
				e.raws[t] = {
					raw: r,
					value: s
				};
			}
			e[t] = s;
		}
		rule(e) {
			e.pop();
			let t = new o();
			this.init(t, e[0][2]), t.raws.between = this.spacesAndCommentsFromEnd(e), this.raw(t, "selector", e), this.current = t;
		}
		spacesAndCommentsFromEnd(e) {
			let t, n = "";
			for (; e.length && (t = e[e.length - 1][0], t === "space" || t === "comment");) n = e.pop()[1] + n;
			return n;
		}
		spacesAndCommentsFromStart(e) {
			let t, n = "";
			for (; e.length && (t = e[0][0], t === "space" || t === "comment");) n += e.shift()[1];
			return n;
		}
		spacesFromEnd(e) {
			let t, n = "";
			for (; e.length && (t = e[e.length - 1][0], t === "space");) n = e.pop()[1] + n;
			return n;
		}
		stringFrom(e, t) {
			let n = "";
			for (let r = t; r < e.length; r++) n += e[r][1];
			return e.splice(t, e.length - t), n;
		}
		unclosedBlock() {
			let e = this.current.source.start;
			throw this.input.error("Unclosed block", e.line, e.column);
		}
		unclosedBracket(e) {
			throw this.input.error("Unclosed bracket", { offset: e[2] }, { offset: e[2] + 1 });
		}
		unexpectedClose(e) {
			throw this.input.error("Unexpected }", { offset: e[2] }, { offset: e[2] + 1 });
		}
		unknownWord(e) {
			throw this.input.error("Unknown word " + e[0][1], { offset: e[0][2] }, { offset: e[0][2] + e[0][1].length });
		}
		unnamedAtrule(e, t) {
			throw this.input.error("At-rule without name", { offset: t[2] }, { offset: t[2] + t[1].length });
		}
	};
})), Hr = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), r = Fr(), i = Vr();
	function a(e, t) {
		let n = new i(new r(e, t));
		try {
			n.parse();
		} catch (e) {
			throw e;
		}
		return n.root;
	}
	t.exports = a, a.default = a, n.registerParse(a);
})), Ur = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), { my: r } = Dr(), i = class {
		constructor(e, t = {}) {
			if (this.type = "warning", this.text = e, t.node && t.node.source) {
				t.node[r] || n.rebuild(t.node);
				let e = t.node.rangeBy(t);
				this.line = e.start.line, this.column = e.start.column, this.endLine = e.end.line, this.endColumn = e.end.column;
			}
			for (let e in t) this[e] = t[e];
		}
		toString() {
			return this.node ? this.node.error(this.text, {
				index: this.index,
				plugin: this.plugin,
				start: this.start,
				word: this.word
			}).message : this.plugin ? this.plugin + ": " + this.text : this.text;
		}
	};
	t.exports = i, i.default = i;
})), Wr = /* @__PURE__ */ t(((e, t) => {
	var n = Ur(), r = class {
		get content() {
			return this.css;
		}
		constructor(e, t, n) {
			this.processor = e, this.messages = [], this.root = t, this.opts = n, this.css = "", this.map = void 0;
		}
		toString() {
			return this.css;
		}
		warn(e, t = {}) {
			t.plugin || this.lastPlugin && this.lastPlugin.postcssPlugin && (t.plugin = this.lastPlugin.postcssPlugin);
			let r = new n(e, t);
			return this.messages.push(r), r;
		}
		warnings() {
			return this.messages.filter((e) => e.type === "warning");
		}
	};
	t.exports = r, r.default = r;
})), Gr = /* @__PURE__ */ t(((e, t) => {
	var n = {};
	t.exports = function(e) {
		n[e] || (n[e] = !0, typeof console < "u" && console.warn && console.warn(e));
	};
})), Kr = /* @__PURE__ */ t(((e, t) => {
	var n = Z(), r = Mr(), i = zr(), a = Hr(), o = Wr(), s = Q(), c = Er(), { isClean: l, my: u } = Dr();
	Gr();
	var d = {
		atrule: "AtRule",
		comment: "Comment",
		decl: "Declaration",
		document: "Document",
		root: "Root",
		rule: "Rule"
	}, f = {
		AtRule: !0,
		AtRuleExit: !0,
		Comment: !0,
		CommentExit: !0,
		Declaration: !0,
		DeclarationExit: !0,
		Document: !0,
		DocumentExit: !0,
		Once: !0,
		OnceExit: !0,
		postcssPlugin: !0,
		prepare: !0,
		Root: !0,
		RootExit: !0,
		Rule: !0,
		RuleExit: !0
	}, p = {
		Once: !0,
		postcssPlugin: !0,
		prepare: !0
	}, m = 0;
	function h(e) {
		return typeof e == "object" && typeof e.then == "function";
	}
	function g(e) {
		let t = !1, n = d[e.type];
		return e.type === "decl" ? t = e.prop.toLowerCase() : e.type === "atrule" && (t = e.name.toLowerCase()), t && e.append ? [
			n,
			n + "-" + t,
			m,
			n + "Exit",
			n + "Exit-" + t
		] : t ? [
			n,
			n + "-" + t,
			n + "Exit",
			n + "Exit-" + t
		] : e.append ? [
			n,
			m,
			n + "Exit"
		] : [n, n + "Exit"];
	}
	function _(e) {
		let t;
		return t = e.type === "document" ? [
			"Document",
			m,
			"DocumentExit"
		] : e.type === "root" ? [
			"Root",
			m,
			"RootExit"
		] : g(e), {
			eventIndex: 0,
			events: t,
			iterator: 0,
			node: e,
			visitorIndex: 0,
			visitors: []
		};
	}
	function v(e) {
		let t = [e];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e[l] = !1, e.nodes) for (let n of e.nodes) t.push(n);
		}
		return e;
	}
	var y = {}, b = class e {
		get content() {
			return this.stringify().content;
		}
		get css() {
			return this.stringify().css;
		}
		get map() {
			return this.stringify().map;
		}
		get messages() {
			return this.sync().messages;
		}
		get opts() {
			return this.result.opts;
		}
		get processor() {
			return this.result.processor;
		}
		get root() {
			return this.sync().root;
		}
		get [Symbol.toStringTag]() {
			return "LazyResult";
		}
		constructor(t, r, i) {
			this.stringified = !1, this.processed = !1;
			let s;
			if (typeof r == "object" && r && (r.type === "root" || r.type === "document")) s = v(r);
			else if (r instanceof e || r instanceof o) s = v(r.root), r.map && (i.map === void 0 && (i.map = {}), i.map.inline || (i.map.inline = !1), i.map.prev = r.map);
			else {
				let e = a;
				i.syntax && (e = i.syntax.parse), i.parser && (e = i.parser), e.parse && (e = e.parse);
				try {
					s = e(r, i);
				} catch (e) {
					this.processed = !0, this.error = e;
				}
				s && !s[u] && 
				/* c8 ignore next 2 */
				n.rebuild(s);
			}
			this.result = new o(t, s, i), this.helpers = {
				...y,
				postcss: y,
				result: this.result
			}, this.plugins = this.processor.plugins.map((e) => typeof e == "object" && e.prepare ? {
				...e,
				...e.prepare(this.result)
			} : e);
		}
		async() {
			return this.error ? Promise.reject(this.error) : this.processed ? Promise.resolve(this.result) : (this.processing ||= this.runAsync(), this.processing);
		}
		catch(e) {
			return this.async().catch(e);
		}
		finally(e) {
			return this.async().finally(e);
		}
		getAsyncError() {
			throw Error("Use process(css).then(cb) to work with async plugins");
		}
		handleError(e, t) {
			let n = this.result.lastPlugin;
			try {
				t && t.addToError(e), this.error = e, e.name === "CssSyntaxError" && !e.plugin ? (e.plugin = n.postcssPlugin, e.setMessage()) : n.postcssVersion;
			} catch (e) {
				/* c8 ignore next 3 */
				console && console.error && console.error(e);
			}
			return e;
		}
		prepareVisitors() {
			this.listeners = {};
			let e = (e, t, n) => {
				this.listeners[t] || (this.listeners[t] = []), this.listeners[t].push([e, n]);
			};
			for (let t of this.plugins) if (typeof t == "object") for (let n in t) {
				if (!f[n] && /^[A-Z]/.test(n)) throw Error(`Unknown event ${n} in ${t.postcssPlugin}. Try to update PostCSS (${this.processor.version} now).`);
				if (!p[n]) {
					if (typeof t[n] == "object") for (let r in t[n]) r === "*" ? e(t, n, t[n][r]) : e(t, n + "-" + r.toLowerCase(), t[n][r]);
					else typeof t[n] == "function" && e(t, n, t[n]);
				}
			}
			this.hasListener = Object.keys(this.listeners).length > 0;
		}
		async runAsync() {
			this.plugin = 0;
			for (let e = 0; e < this.plugins.length; e++) {
				let t = this.plugins[e], n = this.runOnRoot(t);
				if (h(n)) try {
					await n;
				} catch (e) {
					throw this.handleError(e);
				}
			}
			if (this.prepareVisitors(), this.hasListener) {
				let e = this.result.root;
				for (; !e[l];) {
					e[l] = !0;
					let t = [_(e)];
					for (; t.length > 0;) {
						let e = this.visitTick(t);
						if (h(e)) try {
							await e;
						} catch (e) {
							let n = t[t.length - 1].node;
							throw this.handleError(e, n);
						}
					}
				}
				if (this.listeners.OnceExit) for (let [t, n] of this.listeners.OnceExit) {
					this.result.lastPlugin = t;
					try {
						if (e.type === "document") {
							let t = e.nodes.map((e) => n(e, this.helpers));
							await Promise.all(t);
						} else await n(e, this.helpers);
					} catch (e) {
						throw this.handleError(e);
					}
				}
			}
			return this.processed = !0, this.stringify();
		}
		runOnRoot(e) {
			this.result.lastPlugin = e;
			try {
				if (typeof e == "object" && e.Once) {
					if (this.result.root.type === "document") {
						let t = this.result.root.nodes.map((t) => e.Once(t, this.helpers));
						return h(t[0]) ? Promise.all(t) : t;
					}
					return e.Once(this.result.root, this.helpers);
				}
				if (typeof e == "function") return e(this.result.root, this.result);
			} catch (e) {
				throw this.handleError(e);
			}
		}
		stringify() {
			if (this.error) throw this.error;
			if (this.stringified) return this.result;
			this.stringified = !0, this.sync();
			let e = this.result.opts, t = c;
			e.syntax && (t = e.syntax.stringify), e.stringifier && (t = e.stringifier), t.stringify && (t = t.stringify);
			let n = this.result.root.source;
			if (e.map === void 0 && !(n && n.input && n.input.map)) {
				let e = "";
				return t(this.result.root, (t) => {
					e += t;
				}), this.result.css = e, this.result;
			}
			let r = new i(t, this.result.root, this.result.opts).generate();
			return this.result.css = r[0], this.result.map = r[1], this.result;
		}
		sync() {
			if (this.error) throw this.error;
			if (this.processed) return this.result;
			if (this.processed = !0, this.processing) throw this.getAsyncError();
			for (let e of this.plugins) if (h(this.runOnRoot(e))) throw this.getAsyncError();
			if (this.prepareVisitors(), this.hasListener) {
				let e = this.result.root;
				for (; !e[l];) e[l] = !0, this.walkSync(e);
				if (this.listeners.OnceExit) {
					if (e.type === "document") for (let t of e.nodes) this.visitSync(this.listeners.OnceExit, t);
					else this.visitSync(this.listeners.OnceExit, e);
				}
			}
			return this.result;
		}
		then(e, t) {
			return this.async().then(e, t);
		}
		toString() {
			return this.css;
		}
		visitSync(e, t) {
			for (let [n, r] of e) {
				this.result.lastPlugin = n;
				let e;
				try {
					e = r(t, this.helpers);
				} catch (e) {
					throw this.handleError(e, t.proxyOf);
				}
				if (t.type !== "root" && t.type !== "document" && !t.parent) return !0;
				if (h(e)) throw this.getAsyncError();
			}
		}
		visitTick(e) {
			let t = e[e.length - 1], { node: n, visitors: r } = t;
			if (n.type !== "root" && n.type !== "document" && !n.parent) {
				e.pop();
				return;
			}
			if (r.length > 0 && t.visitorIndex < r.length) {
				let [e, i] = r[t.visitorIndex];
				t.visitorIndex += 1, t.visitorIndex === r.length && (t.visitors = [], t.visitorIndex = 0), this.result.lastPlugin = e;
				try {
					return i(n.toProxy(), this.helpers);
				} catch (e) {
					throw this.handleError(e, n);
				}
			}
			if (t.iterator !== 0) {
				let r = t.iterator;
				t.descending && (t.descending = !1, n.indexes[r] += 1);
				let i;
				for (; i = n.nodes[n.indexes[r]];) {
					if (!i[l]) {
						i[l] = !0, t.descending = !0, e.push(_(i));
						return;
					}
					n.indexes[r] += 1;
				}
				t.iterator = 0, delete n.indexes[r];
			}
			let i = t.events;
			for (; t.eventIndex < i.length;) {
				let e = i[t.eventIndex];
				if (t.eventIndex += 1, e === m) {
					n.nodes && n.nodes.length && (n[l] = !0, t.iterator = n.getIterator());
					return;
				}
				if (this.listeners[e]) {
					t.visitors = this.listeners[e];
					return;
				}
			}
			e.pop();
		}
		walkSync(e) {
			e[l] = !0;
			let t = [{
				eventIndex: 0,
				events: g(e),
				iterator: 0,
				node: e
			}];
			for (; t.length > 0;) {
				let e = t[t.length - 1], n = e.node;
				if (e.iterator !== 0) {
					let r = e.iterator;
					e.descending && (e.descending = !1, n.indexes[r] += 1);
					let i, a = !1;
					for (; i = n.nodes[n.indexes[r]];) {
						if (!i[l]) {
							i[l] = !0, e.descending = !0, t.push({
								eventIndex: 0,
								events: g(i),
								iterator: 0,
								node: i
							}), a = !0;
							break;
						}
						n.indexes[r] += 1;
					}
					if (a) continue;
					e.iterator = 0, delete n.indexes[r];
				}
				if (e.eventIndex < e.events.length) {
					let r = e.events[e.eventIndex];
					if (e.eventIndex += 1, r === m) n.nodes && n.nodes.length && (e.iterator = n.getIterator());
					else {
						let e = this.listeners[r];
						e && this.visitSync(e, n.toProxy()) && t.pop();
					}
					continue;
				}
				t.pop();
			}
		}
		warnings() {
			return this.sync().warnings();
		}
	};
	b.registerPostcss = (e) => {
		y = e;
	}, t.exports = b, b.default = b, s.registerLazyResult(b), r.registerLazyResult(b);
})), qr = /* @__PURE__ */ t(((e, t) => {
	var n = zr(), r = Hr(), i = Wr(), a = Er();
	Gr();
	var o = class {
		get content() {
			return this.result.css;
		}
		get css() {
			return this.result.css;
		}
		get map() {
			return this.result.map;
		}
		get messages() {
			return [];
		}
		get opts() {
			return this.result.opts;
		}
		get processor() {
			return this.result.processor;
		}
		get root() {
			if (this._root) return this._root;
			let e, t = r;
			try {
				e = t(this._css, this._opts);
			} catch (e) {
				this.error = e;
			}
			if (this.error) throw this.error;
			return this._root = e, e;
		}
		get [Symbol.toStringTag]() {
			return "NoWorkResult";
		}
		constructor(e, t, r) {
			t = t.toString(), this.stringified = !1, this._processor = e, this._css = t, this._opts = r, this._map = void 0;
			let o = a;
			this.result = new i(this._processor, void 0, this._opts), this.result.css = t;
			let s = this;
			Object.defineProperty(this.result, "root", { get() {
				return s.root;
			} });
			let c = new n(o, void 0, this._opts, t);
			if (c.isMap()) {
				let [e, t] = c.generate();
				e && (this.result.css = e), t && (this.result.map = t);
			} else c.clearAnnotation(), this.result.css = c.css;
		}
		async() {
			return this.error ? Promise.reject(this.error) : Promise.resolve(this.result);
		}
		catch(e) {
			return this.async().catch(e);
		}
		finally(e) {
			return this.async().finally(e);
		}
		sync() {
			if (this.error) throw this.error;
			return this.result;
		}
		then(e, t) {
			return this.async().then(e, t);
		}
		toString() {
			return this._css;
		}
		warnings() {
			return [];
		}
	};
	t.exports = o, o.default = o;
})), Jr = /* @__PURE__ */ t(((e, t) => {
	var n = Mr(), r = Kr(), i = qr(), a = Q(), o = class {
		constructor(e = []) {
			this.version = "8.5.34", this.plugins = this.normalize(e);
		}
		normalize(e) {
			let t = [];
			for (let n of e) if (n.postcss === !0 ? n = n() : n.postcss && (n = n.postcss), typeof n == "object" && Array.isArray(n.plugins)) t = t.concat(n.plugins);
			else if (typeof n == "object" && n.postcssPlugin) t.push(n);
			else if (typeof n == "function") t.push(n);
			else if (typeof n != "object" || !n.parse && !n.stringify) throw Error(n + " is not a PostCSS plugin");
			return t;
		}
		process(e, t = {}) {
			return !this.plugins.length && !t.parser && !t.stringifier && !t.syntax ? new i(this, e, t) : new r(this, e, t);
		}
		use(e) {
			return this.plugins = this.plugins.concat(this.normalize([e])), this;
		}
	};
	t.exports = o, o.default = o, a.registerProcessor(o), n.registerProcessor(o);
})), $ = /* @__PURE__ */ e((/* @__PURE__ */ t(((e, t) => {
	var n = jr(), r = kr(), i = Z(), a = wr(), o = Ar(), s = Mr(), c = Rr(), l = Fr(), u = Kr(), d = Ir(), f = Or(), p = Hr(), m = Jr(), h = Wr(), g = Q(), _ = Lr(), v = Er(), y = Ur();
	function b(...e) {
		return e.length === 1 && Array.isArray(e[0]) && (e = e[0]), new m(e);
	}
	b.plugin = function(e, t) {
		let n = !1;
		function r(...r) {
			console && console.warn && !n && (n = !0, console.warn(e + ": postcss.plugin was deprecated. Migration guide:\nhttps://evilmartians.com/chronicles/postcss-8-plugin-migration"), process.env.LANG && process.env.LANG.startsWith("zh") && 
			/* c8 ignore next 7 */
			console.warn(e + ": 里面 postcss.plugin 被弃用. 迁移指南:\nhttps://www.w3ctech.com/topic/2226"));
			let i = t(...r);
			return i.postcssPlugin = e, i.postcssVersion = new m().version, i;
		}
		let i;
		return Object.defineProperty(r, "postcss", { get() {
			return i ||= r(), i;
		} }), r.process = function(e, t, n) {
			return b([r(n)]).process(e, t);
		}, r;
	}, b.stringify = v, b.parse = p, b.fromJSON = c, b.list = d, b.comment = (e) => new r(e), b.atRule = (e) => new n(e), b.decl = (e) => new o(e), b.rule = (e) => new _(e), b.root = (e) => new g(e), b.document = (e) => new s(e), b.CssSyntaxError = a, b.Declaration = o, b.Container = i, b.Processor = m, b.Document = s, b.Comment = r, b.Warning = y, b.AtRule = n, b.Result = h, b.Input = l, b.Rule = _, b.Root = g, b.Node = f, u.registerPostcss(b), t.exports = b, b.default = b;
})))(), 1), Yr = $.default;
$.default.stringify, $.default.fromJSON, $.default.plugin, $.default.parse, $.default.list, $.default.document, $.default.comment, $.default.atRule, $.default.rule, $.default.decl, $.default.root, $.default.CssSyntaxError, $.default.Declaration, $.default.Container, $.default.Processor, $.default.Document, $.default.Comment, $.default.Warning, $.default.AtRule, $.default.Result, $.default.Input, $.default.Rule, $.default.Root, $.default.Node;
//#endregion
//#region media-desk/src/studio/web-viewport.js
function Xr(e = "") {
	let t = /^(\d+(?:\.\d+)?)px$/i.exec(e);
	if (t) return Math.round(Number(t[1]));
	let n = /^min\(\s*([^(),]+)\s*,\s*([^(),]+)\s*\)$/i.exec(e);
	if (n) {
		let e = n.slice(1).map((e) => e.trim());
		if (e.some((e) => /^[\d.]+(?:vw|vh|dvw|dvh|%)$/i.test(e))) {
			let t = e.find((e) => /^\d+(?:\.\d+)?px$/i.test(e));
			if (t) return Math.round(parseFloat(t));
		}
	}
}
function Zr(e) {
	let t = Xr(e.width), r = Xr(e.height), i = /^(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?$/.exec(e["aspect-ratio"] || "");
	if (i && (!t || !r)) {
		let e = Number(i[1]) / Number(i[2] || 1);
		t ??= r ? Math.round(r * e) : 1024, r ??= Math.round(t / e);
	}
	if (n({
		width: t,
		height: r
	})) return {
		width: t,
		height: r
	};
}
function Qr(e, t = r) {
	if (n(e.viewport)) return e.viewport;
	try {
		let t = Sr(e.html || "").childNodes.find((e) => e.tagName === "html"), n = t.childNodes.find((e) => e.tagName === "body"), r = [...t.childNodes.find((e) => e.tagName === "head").childNodes, ...n.childNodes].filter((e) => e.tagName === "style"), i = (Yr.parse([e.css, ...r.map((e) => e.childNodes.map((e) => e.value).join(""))].join("\n")).nodes || []).filter((e) => e.type === "rule"), a = [t, n], o = n.childNodes;
		for (let e = 0; e < 2; e++) {
			let e = o.filter((e) => [
				"main",
				"section",
				"article",
				"div",
				"svg",
				"canvas"
			].includes(e.tagName));
			if (e.length !== 1 || o.some((e) => [
				"header",
				"footer",
				"nav",
				"aside",
				"p",
				"h1",
				"img",
				"video"
			].includes(e.tagName))) break;
			a.push(e[0]), o = e[0].childNodes || [];
		}
		for (let e of a) {
			let t = Object.fromEntries(e.attrs.map(({ name: e, value: t }) => [e, t])), n = /* @__PURE__ */ new Set([e.tagName, ...(t.class || "").split(/\s+/).filter(Boolean).map((e) => "." + e)]);
			t.id && n.add("#" + t.id);
			let r = {}, a = (e) => {
				for (let t of e) t.type === "decl" && (r[t.prop] = t.value);
			};
			for (let e of i) e.selectors.some((e) => n.has(e)) && a(e.nodes);
			if (t.style && a(Yr.parse("x{" + t.style + "}").first.nodes), ["svg", "canvas"].includes(e.tagName)) {
				for (let e of ["width", "height"]) !r[e] && /^\d+$/.test(t[e]) && (r[e] = t[e] + "px");
				let e = (t.viewBox || "").trim().split(/[\s,]+/).map(Number);
				!r["aspect-ratio"] && e.length === 4 && e[2] > 0 && e[3] > 0 && (r["aspect-ratio"] = e[2] + "/" + e[3]);
			}
			let o = Zr(r);
			if (o) return o;
		}
	} catch {}
	return t;
}
//#endregion
export { Qr as webViewport };
