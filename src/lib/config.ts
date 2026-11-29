import { resolve } from "node:path";
import {
	type BorderStyle,
	type CliRenderer,
	isValidBorderStyle,
	parseColor,
	RGBA,
	type TerminalColors,
	type ThemeMode,
} from "@opentui/core";
import type { BunFile } from "bun";
import { HOME_DIRECTORY, TRASH_PATH, USER_CONFIG_PATH } from "./consts";
import { logError, setLogsPath } from "./log";

export interface BookmarkType {
	label: string;
	mount: string;
}

const THEME_KEYS = [
	"bg",
	"fg",
	"border",
	"success",
	"danger",
	"accent",
	"surface",
] as const;

const SYNTAX_KEYS = [
	"keyword",
	"string",
	"comment",
	"number",
	"function",
	"type",
] as const;

type ThemeKey = (typeof THEME_KEYS)[number];

type BaseColorKey = Exclude<ThemeKey, "surface">;

type SyntaxKey = (typeof SYNTAX_KEYS)[number];

export interface ThemeType {
	bg: RGBA;
	surface: RGBA;
	fg: RGBA;
	fg_inverse: RGBA;
	muted: RGBA;
	border: RGBA;
	hover: RGBA;
	selected: RGBA;
	active: RGBA;
	pressed: RGBA;
	input_bg: RGBA;
	transparent: RGBA;
	scrollbar_thumb: RGBA;
	scrollbar_track: RGBA;
	marked: RGBA;
	marked_selected: RGBA;
	success: RGBA;
	success_pressed: RGBA;
	danger: RGBA;
	danger_pressed: RGBA;
	syntax: Record<SyntaxKey, RGBA>;
}

interface ConfigFile {
	bookmarks?: BookmarkType[];
	trash_path?: string;
	logs_path?: string;
	double_click_timeout?: number;
	sidebar_width?: unknown;
	preview_width?: unknown;
	border_style?: unknown;
	terminal?: unknown;
	theme?: unknown;
}

async function loadUserConfig(): Promise<ConfigFile> {
	const file: BunFile = Bun.file(USER_CONFIG_PATH);

	if (!(await file.exists())) {
		return {};
	}

	try {
		return Bun.TOML.parse(await file.text()) as ConfigFile;
	} catch (error) {
		logError(error);

		return {};
	}
}

export function expandHome(path: string): string {
	if (path === "~" || path.startsWith("~/")) {
		return HOME_DIRECTORY + path.slice(1);
	}

	return path;
}

function normalizePath(path: string): string {
	return resolve(expandHome(path));
}

const userConfig: ConfigFile = await loadUserConfig();

export const bookmarks: BookmarkType[] = (userConfig.bookmarks ?? []).map(
	(bookmark: BookmarkType): BookmarkType => ({
		...bookmark,
		mount: normalizePath(bookmark.mount),
	}),
);

export const trashPath: string = normalizePath(
	userConfig.trash_path ?? TRASH_PATH,
);

export const trashFilesPath: string = `${trashPath}/files`;

export const trashInfoPath: string = `${trashPath}/info`;

if (userConfig.logs_path) {
	setLogsPath(normalizePath(userConfig.logs_path));
}

export const doubleClickTimeout: number =
	userConfig.double_click_timeout ?? 250;

function parseSetting<T>(
	key: string,
	value: unknown,
	fallback: T,
	parse: (value: unknown) => T | undefined,
): T {
	if (value === undefined) {
		return fallback;
	}

	const parsed: T | undefined = parse(value);

	if (parsed !== undefined) {
		return parsed;
	}

	logError(new Error(`Invalid ${key}: ${JSON.stringify(value)}`));

	return fallback;
}

export type Width = number | `${number}%`;

const COLUMNS_PATTERN: RegExp = /^\d+$/;

const PERCENT_PATTERN: RegExp = /^(\d+(?:\.\d+)?)%$/;

function isPercent(value: string): value is `${number}%` {
	const percent: string | undefined = PERCENT_PATTERN.exec(value)?.[1];

	return percent !== undefined && Number(percent) > 0 && Number(percent) <= 100;
}

function toWidth(value: unknown): Width | undefined {
	const columns: unknown =
		typeof value === "string" && COLUMNS_PATTERN.test(value)
			? Number(value)
			: value;

	if (typeof columns === "number") {
		return Number.isInteger(columns) && columns > 0 ? columns : undefined;
	}

	return typeof columns === "string" && isPercent(columns)
		? columns
		: undefined;
}

export function resolveWidth(width: Width, total: number): number {
	return typeof width === "number"
		? width
		: Math.floor((total * Number.parseFloat(width)) / 100);
}

export const sidebarWidth: Width = parseSetting(
	"sidebar_width",
	userConfig.sidebar_width,
	34,
	toWidth,
);

export const previewWidth: Width = parseSetting(
	"preview_width",
	userConfig.preview_width,
	"30%",
	toWidth,
);

function toBorderStyle(value: unknown): BorderStyle | undefined {
	return isValidBorderStyle(value) ? value : undefined;
}

export const borderStyle: BorderStyle = parseSetting(
	"border_style",
	userConfig.border_style,
	"single",
	toBorderStyle,
);

function splitCommand(command: string): string[] | undefined {
	const parts: string[] = command.split(/\s+/).filter(Boolean);

	return parts.length ? parts : undefined;
}

function isCommand(value: unknown): value is string[] {
	return (
		Array.isArray(value) &&
		value.length > 0 &&
		value.every((part: unknown): boolean => typeof part === "string")
	);
}

function toTerminal(value: unknown): string[] | undefined {
	const command: unknown =
		typeof value === "string" ? splitCommand(value) : value;

	return isCommand(command) ? command : undefined;
}

export const terminalCommand: string[] = parseSetting<string[] | undefined>(
	"terminal",
	userConfig.terminal,
	undefined,
	toTerminal,
) ??
	splitCommand(Bun.env.TERMINAL ?? "") ?? ["xdg-terminal-exec"];

const COLOR_PATTERN: RegExp =
	/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const ANSI_NAMES: readonly string[] = [
	"black",
	"red",
	"green",
	"yellow",
	"blue",
	"magenta",
	"cyan",
	"white",
	"bright-black",
	"bright-red",
	"bright-green",
	"bright-yellow",
	"bright-blue",
	"bright-magenta",
	"bright-cyan",
	"bright-white",
];

type ColorSpec =
	| { kind: "rgb"; rgba: RGBA }
	| { kind: "index"; index: number }
	| { kind: "default" };

type ColorRole = "fg" | "bg" | "color";

const BLACK: RGBA = RGBA.fromValues(0, 0, 0, 1);

const WHITE: RGBA = RGBA.fromValues(1, 1, 1, 1);

const TRANSPARENT: RGBA = RGBA.fromValues(0, 0, 0, 0);

const DARK_SYNTAX: Record<SyntaxKey, string> = {
	keyword: "#FF7B72",
	string: "#A5D6FF",
	comment: "#8B949E",
	number: "#79C0FF",
	function: "#D2A8FF",
	type: "#FFA657",
};

const LIGHT_SYNTAX: Record<SyntaxKey, string> = {
	keyword: "#CF222E",
	string: "#0A3069",
	comment: "#6E7781",
	number: "#0550AE",
	function: "#8250DF",
	type: "#953800",
};

const ANSI_SYNTAX: Record<SyntaxKey, ColorSpec> = {
	keyword: { kind: "index", index: 5 },
	string: { kind: "index", index: 2 },
	comment: { kind: "index", index: 8 },
	number: { kind: "index", index: 6 },
	function: { kind: "index", index: 4 },
	type: { kind: "index", index: 3 },
};

const ANSI_THEME: Record<BaseColorKey, ColorSpec> = {
	bg: { kind: "default" },
	fg: { kind: "default" },
	border: { kind: "default" },
	success: { kind: "index", index: 2 },
	danger: { kind: "index", index: 1 },
	accent: { kind: "index", index: 4 },
};

function hex(value: string): ColorSpec {
	return { kind: "rgb", rgba: parseColor(value) };
}

const HEX_THEME: Record<BaseColorKey, ColorSpec> = {
	bg: hex("#0C0C0C"),
	fg: hex("#fafafa"),
	border: hex("#d4d4d4"),
	success: hex("#16a34a"),
	danger: hex("#dc2626"),
	accent: hex("#0369a1"),
};

function toColorSpec(value: unknown): ColorSpec | undefined {
	if (typeof value === "number") {
		return Number.isInteger(value) && value >= 0 && value <= 255
			? { kind: "index", index: value }
			: undefined;
	}

	if (typeof value !== "string") {
		return undefined;
	}

	const name: string = value.toLowerCase();

	if (name === "default") {
		return { kind: "default" };
	}

	const index: number = ANSI_NAMES.indexOf(name);

	if (index !== -1) {
		return { kind: "index", index };
	}

	if (name === "transparent" || COLOR_PATTERN.test(value)) {
		return { kind: "rgb", rgba: parseColor(value) };
	}

	return undefined;
}

function parseThemeColor(key: string, value: unknown): ColorSpec | undefined {
	if (value === undefined) {
		return undefined;
	}

	const spec: ColorSpec | undefined = toColorSpec(value);

	if (spec) {
		return spec;
	}

	logError(new Error(`Invalid color for "${key}": ${String(value)}`));

	return undefined;
}

function withAlpha(color: RGBA, alpha: number): RGBA {
	return RGBA.fromValues(color.r, color.g, color.b, alpha);
}

function toRgb(color: RGBA): RGBA {
	return withAlpha(color, color.a);
}

function isLight(color: RGBA): boolean {
	return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b > 0.5;
}

function isTable(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<K extends string>(keys: readonly K[], key: string): key is K {
	return (keys as readonly string[]).includes(key);
}

function parseColorTable<K extends string>(
	name: string,
	value: unknown,
	keys: readonly K[],
	tables: readonly string[] = [],
): Partial<Record<K, ColorSpec>> {
	const colors: Partial<Record<K, ColorSpec>> = {};

	if (value === undefined) {
		return colors;
	}

	if (!isTable(value)) {
		logError(new Error(`Invalid ${name} table: ${String(value)}`));

		return colors;
	}

	for (const [key, color] of Object.entries(value)) {
		if (tables.includes(key)) {
			continue;
		}

		if (!isOneOf(keys, key)) {
			logError(new Error(`Unknown ${name} key "${key}"`));

			continue;
		}

		const parsed: ColorSpec | undefined = parseThemeColor(
			`${name}.${key}`,
			color,
		);

		if (parsed) {
			colors[key] = parsed;
		}
	}

	return colors;
}

const themeSpecs: Partial<Record<ThemeKey, ColorSpec>> = parseColorTable(
	"theme",
	userConfig.theme,
	THEME_KEYS,
	["syntax"],
);

const syntaxSpecs: Partial<Record<SyntaxKey, ColorSpec>> = parseColorTable(
	"theme.syntax",
	isTable(userConfig.theme) ? userConfig.theme.syntax : undefined,
	SYNTAX_KEYS,
);

const defaultTheme: Record<BaseColorKey, ColorSpec> = Object.values(
	themeSpecs,
).some((spec: ColorSpec | undefined): boolean => spec?.kind === "rgb")
	? HEX_THEME
	: ANSI_THEME;

function baseSpec(key: BaseColorKey): ColorSpec {
	return themeSpecs[key] ?? defaultTheme[key];
}

const ansiSyntax: boolean = baseSpec("bg").kind !== "rgb";

const usedSpecs: ColorSpec[] = [
	...(Object.keys(defaultTheme) as BaseColorKey[]).map(baseSpec),
	...(themeSpecs.surface ? [themeSpecs.surface] : []),
	...SYNTAX_KEYS.flatMap((key: SyntaxKey): ColorSpec[] => {
		const spec: ColorSpec | undefined =
			syntaxSpecs[key] ?? (ansiSyntax ? ANSI_SYNTAX[key] : undefined);

		return spec ? [spec] : [];
	}),
];

const usesPalette: boolean = usedSpecs.some(
	(spec: ColorSpec): boolean => spec.kind !== "rgb",
);

const paletteSize: number = usedSpecs.some(
	(spec: ColorSpec): boolean => spec.kind === "index" && spec.index >= 16,
)
	? 256
	: 16;

const PALETTE_TIMEOUT: number = 500;

function makeTheme(
	terminal: TerminalColors | null,
	mode: ThemeMode | null,
): ThemeType {
	const light: boolean = mode === "light";
	const defaultFg: RGBA = parseColor(
		terminal?.defaultForeground ?? (light ? "#000000" : "#ffffff"),
	);
	const defaultBg: RGBA = parseColor(
		terminal?.defaultBackground ?? (light ? "#ffffff" : "#000000"),
	);

	function resolve(spec: ColorSpec, role: ColorRole): RGBA {
		switch (spec.kind) {
			case "rgb":
				return spec.rgba;
			case "index":
				return RGBA.fromIndex(
					spec.index,
					terminal?.palette[spec.index] ?? undefined,
				);
			case "default":
				if (role === "bg") {
					return RGBA.defaultBackground(defaultBg);
				}

				return role === "fg" ? RGBA.defaultForeground(defaultFg) : defaultFg;
		}
	}

	function color(key: BaseColorKey, role: ColorRole = "color"): RGBA {
		return resolve(baseSpec(key), role);
	}

	const bg: RGBA = color("bg", "bg");
	const fg: RGBA = color("fg", "fg");
	const success: RGBA = color("success");
	const danger: RGBA = color("danger");
	const accent: RGBA = color("accent");
	const transparent: boolean = bg.a === 0;
	const dark: boolean = transparent ? isLight(fg) : !isLight(bg);
	const fallback: RGBA = dark ? BLACK : WHITE;
	const opaqueBg: RGBA = transparent ? fallback : withAlpha(bg, 1);
	const palette: Record<SyntaxKey, string> = dark ? DARK_SYNTAX : LIGHT_SYNTAX;

	function syntax(key: SyntaxKey): RGBA {
		const spec: ColorSpec | undefined = syntaxSpecs[key];

		if (spec) {
			return resolve(spec, "color");
		}

		return ansiSyntax
			? resolve(ANSI_SYNTAX[key], "color")
			: parseColor(palette[key]);
	}

	return {
		bg,
		surface: themeSpecs.surface
			? resolve(themeSpecs.surface, "bg")
			: bg.a === 1
				? bg
				: opaqueBg,
		fg,
		fg_inverse: opaqueBg,
		muted: withAlpha(fg, 0.75),
		border: color("border", "fg"),
		hover: withAlpha(fg, 0.25),
		selected: withAlpha(fg, 0.75),
		active: toRgb(fg),
		pressed: withAlpha(fg, 0.75),
		input_bg: withAlpha(fg, 0.25),
		transparent: TRANSPARENT,
		scrollbar_thumb: withAlpha(fg, 0.5),
		scrollbar_track: TRANSPARENT,
		marked: withAlpha(accent, 0.25),
		marked_selected: withAlpha(accent, 0.75),
		success,
		success_pressed: withAlpha(success, 0.75),
		danger,
		danger_pressed: withAlpha(danger, 0.75),
		syntax: {
			keyword: syntax("keyword"),
			string: syntax("string"),
			comment: syntax("comment"),
			number: syntax("number"),
			function: syntax("function"),
			type: syntax("type"),
		},
	};
}

function queryPalette(renderer: CliRenderer): Promise<TerminalColors | null> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timeout: Promise<null> = new Promise(
		(resolve: (value: null) => void): void => {
			timer = setTimeout((): void => resolve(null), PALETTE_TIMEOUT);
		},
	);

	return Promise.race([
		renderer.getPalette({ size: paletteSize, timeout: PALETTE_TIMEOUT }),
		timeout,
	])
		.catch((error: unknown): null => {
			logError(error);

			return null;
		})
		.finally((): void => {
			clearTimeout(timer);
		});
}

export let theme: ThemeType;

export async function loadTheme(renderer: CliRenderer): Promise<void> {
	const terminal: TerminalColors | null = usesPalette
		? await queryPalette(renderer)
		: null;

	try {
		theme = makeTheme(terminal, renderer.themeMode);
	} catch (error) {
		logError(error);

		theme = makeTheme(null, renderer.themeMode);
	}
}
