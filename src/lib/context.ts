import * as core from "@opentui/core";
import { loadTheme } from "./config";
import { logError } from "./log";

export let ctx: core.CliRenderer;

export function makeApp(callback: () => void) {
	core
		.createCliRenderer({
			exitOnCtrlC: false,
			consoleOptions: {
				sizePercent: 20,
			},
		})
		.then(async (context: core.CliRenderer): Promise<void> => {
			ctx = context;

			// ctx.console.show();

			await loadTheme(context);

			callback();
		})
		.catch((error: Error) => {
			logError(error);
		});
}
