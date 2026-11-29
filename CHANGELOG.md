# Changelog

## 0.4.3 (2026-11-29)

### Added

- Theme colours can be the terminal's own colours. A colour can be one of the 16 ANSI colours by name, such as `blue` or `bright-black`, a palette number from `0` to `255`, or `"default"` for the terminal's own background (`bg` and `surface`) or text colour (every other key). Hex colours work as before.

### Changed

- The default theme uses the terminal's colours: its default background and text colours, `blue` for `accent`, `green` for `success` and `red` for `danger`. Code previews use the terminal's palette too, unless `bg` is a hex colour. The previous default dark theme is in the README as Midnight.
- When the theme uses terminal colours, filet asks the terminal for its palette once at startup, waiting at most half a second, so hover, selection and marked rows blend the terminal's real colours. A terminal that doesn't answer in time gets the standard xterm colours for the blends. Themes made only of hex colours skip the question.
- A theme that sets any key to a hex colour fills the keys it leaves out from the Midnight theme, the previous default, instead of from the terminal, so a partial hex theme from an earlier version looks the same as before.
- Hex colours must start with `#`. Without it, a mistyped colour name such as `"bad"` was read as the hex colour `#bbaadd`. It's now invalid and written to the error log.
- The README's From a release commands name 0.4.3.

### Internal

- `lib/config.ts` parses theme colours into `ColorSpec`s when it loads. The theme is built by the new `loadTheme()`, which `makeApp` in `lib/context.ts` awaits before building the UI, and `theme` is now assigned there. Palette colours use `RGBA.fromIndex`, and `"default"` uses `RGBA.defaultForeground` and `RGBA.defaultBackground`, with the terminal's answer as their RGB value for blending. `active` is a plain RGB copy of `fg`, since it's drawn as a background. The palette question is cut off after 500ms with `Promise.race`, since OpenTUI's own timeout doesn't cover its OSC support probe or its wait for tmux's version, and asks for all 256 colours when the theme uses a number above 15. If building the theme from the terminal's answer fails, the error is logged and the theme is built without it.
- `Button` builds its background colours when it's made instead of when its module loads, since the theme doesn't exist yet at that point.

## 0.4.2

### Added

- The footer shows how many folders and files the current folder holds on its right, such as `3 folders · 12 files`, or how many match while searching. Symlinked folders count as folders. On a narrow footer, including beside the file chooser's buttons, it hides while a message is showing, so the two don't overlap.

### Changed

- The preview sidebar opens over the right of the file list instead of narrowing it, between the path bar and the footer, which stay fully visible. Its width is capped so at least 20 columns of the list stay visible, and it hides when that would leave it under 20 columns. The list's names are shortened with `…` and its scrollbar moves left so both stop at the preview's edge.
- The preview sidebar hides when the terminal is 60 columns wide or less, down from 140.
- The version moved from the window's bottom right corner to its bottom left, below the sidebar, so it sits away from the footer's count.
- The README's From a release commands name 0.4.2.

### Internal

- `main.ts` wraps `VirtualExplorer` and `PreviewSidebar` in a `Flex`, and `PreviewSidebar` is positioned absolutely inside it. It resizes when that box resizes, using the new `resolveWidth()` in `lib/config.ts` and `PREVIEW_MIN_LIST` and `PREVIEW_MIN_PANEL` in `lib/consts.ts`. It first sizes itself once it has been added to that box. The columns it covers are published in `$previewInset`, which `DirentList` subtracts from its row width and uses to place its scrollbar.

## 0.4.1 (2026-11-17)

### Fixed

- Rust files (`.rs`) show the Rust icon instead of a registered trademark sign. `.rs` was listed twice in the icon table, and the second entry had the wrong icon.
- Saving through the file chooser under a new name, or into another folder, did nothing. xdg-desktop-portal-termfilechooser rejects a path that doesn't exist, so the application got no file, and the portal's help file stayed at the suggested path, usually in the home folder. filet now creates the new file empty before handing its path back, and removes it again if the path can't be handed back. The portal then removes its help file and the application writes into the new file.
- While saving, the portal's help file at the suggested path showed in the folder as if it had already been saved, and stayed selected. filet now recognises the help file by the portal's name in its first line and hides it.

### Changed

- Saving through the file chooser no longer asks for a name as soon as filet opens, which had to be cancelled before choosing another folder. Move to the folder, then press `C` or Save to name the file.
- The README's From a release commands name 0.4.1.

## 0.4.0 (2026-11-15)

### Added

- Open With… in a file's context menu, below Open, lists the applications that open the file and opens it in the one you click. It reads the desktop entries in the XDG data folders, including Flatpak's, for the file's type from `xdg-mime` and the types it belongs to, such as `text/plain` for source code. The default application from `xdg-mime`, the one Open uses, comes first, marked Default, followed by those added in `mimeapps.list` and then the rest by name. Applications removed in `mimeapps.list` are left out unless a higher priority `mimeapps.list` adds them, and so are deleted entries (`Hidden=true`) and those whose `TryExec` program isn't installed. Terminal applications open in the terminal set by `terminal`, with `-e`, `-x`, `--` or `start --` added for terminals that need it. File names are quoted when they're put in the command, so a name can't run commands through an entry that uses `sh -c`. When the type can't be found, or no application opens it, the footer says so.
- Menu items that are too long for the menu are cut short instead of wrapping.
- The sidebar links to `~/Projects`, under Downloads, when that folder exists.
- `border_style` in the config file sets the style of every border, including the window, the lines between panels, menus and dialogs: `single`, `double`, `rounded` or `heavy`. It defaults to `single`, and an invalid value falls back to it and is written to the error log.

### Changed

- The window has one border around it, and the sidebar, explorer and preview draw only the lines between them. The version is shown in the window's bottom right corner.
- Lines join where they meet, with `├`, `┤`, `┬`, `┴` and `┼`, where the panels meet the window border and at the headers, footers, sidebar dividers and menu dividers. Before, a gap showed between a line and the border it ended at.
- The README's From a release commands name 0.4.0, and its example bookmark is `~/Work` instead of `~/Projects`, which the sidebar now shows itself.

## 0.3.9 (2026-11-15)

### Changed

- The binary is about 97.5 MB instead of 126 MB. The build leaves out the Bun command line and the Bun features filet never uses, such as its servers, databases and test runner.
- The README's From a release commands name 0.3.9.

### Internal

- `src/build.ts` sets `compile.trim` with a `remove` list of unused Bun features, because OpenTUI's dynamic `globalThis` and Worker lookups keep the compiler from trimming them itself. A removed feature throws `ERR_FEATURE_REMOVED` when called, so test the built binary after adding a Bun API. It no longer builds with `bytecode`, which added about 3.4 MB.
- Building needs Bun 1.4.5 or later. `package.json` overrides `bun-types` to `canary` so `compile.trim` type checks, until 1.4.5 is released.

## 0.3.8 (2026-11-12)

### Added

- filet works as a file chooser for other applications through [xdg-desktop-portal-termfilechooser](https://github.com/hunkyburrito/xdg-desktop-portal-termfilechooser). `filet --chooser-file <out>` writes the chosen paths to `<out>`, one per line, and quits. `--multiple`, `--directory` and `--save` match the portal's modes. `Return` or a double click on a file chooses it, and `C` chooses the marked items, the current folder or, when saving, asks for a name. When the suggested file doesn't exist, filet asks for a name straight away. Saving onto an existing file or link other than the suggested one asks first. The trash link is hidden and the trash can't be opened while choosing. `Q` cancels without a confirmation. If the command line can't be read, filet opens your home folder and says so in the footer. The footer names the mode and its keys, and the context menus gain Choose, Save, Choose This Folder, or Choose Marked Folders when folders are marked, and Save Here. The install script adds `~/.local/bin/filet-wrapper.sh` for the portal's `cmd`.
- `install.sh --terminal <command>`, or `bun run install:app --terminal <command>`, makes the desktop entry open filet with that terminal command, such as `kitty --app-id filet`, instead of letting the launcher choose. An app id lets window manager rules match filet's window, for example to float it. The command is saved in the desktop entry as `X-Filet-Terminal` and reused by later installs, `--terminal ""` resets it, and an interactive install with nothing saved asks for one.
- In file chooser mode, the footer has Cancel and Choose buttons on its right, or Cancel and Save when saving. Choose does the same as `C`.

### Changed

- The README's From a release commands name 0.3.8.
- The README's Features section lists each feature in one sentence.
- Trash and Delete in the context menu are drawn in the theme's `danger` colour.

### Fixed

- In terminals shorter than about 35 rows, the explorer's footer shrank, and its message was drawn over the footer's bottom border. The header and footer now keep their height, and only the file list gets shorter.
- Quitting left the process running for about a second after the screen was restored, so a terminal opened just for filet, such as the file chooser's, stayed open and empty for that long.

### Internal

- New `lib/chooser.ts` parses the command line with `util.parseArgs` and exports `chooser`, `startPath`, `suggestedName`, `chooserHeading()` and `choose()`. `main.ts` passes `startPath` to `openStartPath`, which opens the suggested file's folder when saving to a file that doesn't exist yet. A command line that can't be parsed is logged and its first argument is used as the path.
- `SHORTCUTS.choose` and the exported `chooseDirent()` in `lib/shortcuts.ts`. A shortcut with `enabled: false` is left out of the keymap and the controls modal.
- `$activePath` in `SidebarLink.ts` is a plain atom, updated by listeners on `$currentPath` and `$linkPaths`, instead of a `computed` store. When the sidebar links were destroyed on quit, the computed store lost its last listener and nanostores started a 1 second unmount timer, which kept the process alive.
- `MenuButton` takes `danger` to draw its label in `theme.danger` when it isn't highlighted.
- `scripts/filet-wrapper.sh` is copied to `dist/` by `bun run build` and packed by `bun run archive`. It prints its usage and exits when given fewer than 6 arguments.
- New `nameProblem()` in `lib/filesystem.ts` holds the name checks shared by `canUseName()` and the save prompt. `go()` and `openStartPath()` refuse trash paths in chooser mode, and `promptOnStart` in `lib/chooser.ts` opens the save prompt from `main.ts`.

## 0.3.7 (2026-11-10)

### Added

- `sidebar_width` and `preview_width` in the config file set the widths of the sidebar and the preview sidebar, as a number of columns, such as `40` or `"40"`, or a percentage of the terminal's width, such as `"25%"`. They default to `34` and `"30%"`. An invalid width falls back to its default and is written to the error log.
- The sidebar lists every drive or partition that isn't mounted, such as a second internal SSD, not only plugged-in drives and drives unmounted since filet started. EFI system, extended boot (XBOOTLDR), Windows recovery, Microsoft reserved and BIOS boot partitions stay hidden, and so do BitLocker volumes.
- When polkit wants a password to mount, unmount or power off a drive, your desktop's polkit agent asks for it while filet keeps running. Without an agent, such as over SSH or in a bare TTY, filet pauses and runs `udisksctl` in the terminal so it can ask, then resumes. Ctrl+C at that prompt cancels without closing filet, and keys typed during it no longer reach filet afterwards. Two drives that both need the prompt ask one after the other. A cancelled prompt or a dismissed polkit dialog shows the failure in the footer without writing an error to the log, and a failed prompt logs `udisksctl`'s own error.

### Changed

- The sidebar keeps its configured width on narrow terminals instead of shrinking, like the preview sidebar.
- The preview sidebar is 30% of the terminal's width by default, down from 40%.
- The README's From a release commands name 0.3.7.

### Internal

- New `Width` type and `parseWidth()` in `lib/config.ts`, which export `sidebarWidth` and `previewWidth`. A width is a positive integer, a string of digits that is read as one, or a string of a number greater than 0 and at most 100 followed by `%`.
- `lib/drives.ts` reads `PARTTYPE` from `lsblk` and skips partition types in `HIDDEN_PART_TYPES`. `seenMounted` is gone. `runUdisks` runs `udisksctl` detached from the terminal without `--no-user-interaction`, so polkit can use the session's agent, and falls back to `runUdisksInteractive()` when it fails with `NotAuthorizedCanObtain`. Terminal prompts are queued, and `flushInput()` calls libc's `tcflush` through `bun:ffi` before filet resumes. `runUdisks` returns `false` on a cancel, which ends the mount or eject task without an error.

## 0.3.6 (2026-11-09)

### Added

- Pasting onto a name that already exists opens a dialog with Cancel, Skip, Replace and Keep both. Keep both, the default for `Return`, names the new item `name (2).ext`, keeping archive extensions such as `.tar.gz` together and never splitting a folder's name at a dot. `S` skips, `R` replaces, and `Escape` cancels the rest of the paste. Replace moves the existing item aside until the new one is in place, and puts it back if the paste fails. If the paste fails after leaving something in its place, the existing item is kept under a hidden `.filet-replaced-…` name, and the log says where. Keys pressed with Ctrl, Alt or Meta are ignored by the dialog. When more items follow, Apply to all, toggled by clicking it or pressing `A`, reuses the answer for the rest. If another dialog is open when a conflict comes up, the conflict dialog waits for it to close.
- Pasting a copy into its own folder keeps both without asking. Pasting a folder into itself or one of its subfolders is refused with "Can't paste a folder into itself", and replacing a folder with an item from inside it is refused too. A refusal is shown in the footer only when nothing else failed, and isn't logged.
- A copy that fails partway, including the copy a move falls back to across filesystems, removes what it had copied.
- Restoring from trash onto a path that's taken opens the same dialog, without Apply to all.

### Changed

- Search filters the list as you type. `Return` leaves the search field and keeps the filter, and `Escape` still clears it.
- Copied items stay on the clipboard after a paste, so they can be pasted again. Cut items are still used up once moved.
- Copies keep the permissions and modified time of files, and symbolic links are copied as links instead of as their targets' contents.
- Restoring from trash moves the item back with a rename, copying only when it's on another filesystem, instead of always copying it.
- The sidebar highlights the place, bookmark or drive whose path is the longest match for the current folder, so `~/Documents/notes` highlights Documents. Home and `/` are highlighted only when you're in them.
- The sidebar leaves out Downloads, Documents, Pictures, Music and Videos when the folder doesn't exist at startup.
- In the trash, `Return`, a double click and the context menu's Open no longer open folders, the same as `L`. Files still open.

### Fixed

- Pasting onto a name that already exists failed the whole paste and only logged the error.
- Trashing an item with the same name as one already in the trash overwrote the earlier one. Trashed items now get a free name, `name`, `name.2`, `name.3` and so on, claimed by creating the `.trashinfo` file exclusively.
- `.trashinfo` files now follow the freedesktop spec: `Path=` is percent-encoded per path segment, and `DeletionDate=` is local time as `YYYY-MM-DDThh:mm:ss` instead of ISO UTC.
- A restore whose target existed failed and was only logged. Restore failures are now reported in the footer.
- A folder that can't be read showed an empty list with no message. The footer now says it can't be opened, or that it doesn't exist.

### Internal

- New `Conflict` component and `askConflict()` in `components/Conflict.ts`, which resolves to the choice and whether it applies to all.
- New `uniqueName()`, `entryExists()` and `replaceEntry()` in `lib/filesystem.ts`. `replaceEntry()` renames the target to a hidden `.filet-replaced-<random>` name, places the new item, then removes the backup. It renames the backup back when nothing was placed, and keeps it when something was. `entryExists()` counts only a successful `lstat`. The conflict checks, `copyDirent` and the loops that find a free name in `uniqueName()`, `claimTrashName()` and `archiveName()` use it, so an error other than a missing entry, such as a name that's too long or a folder that can't be searched, fails the operation instead of looping forever. `pathExists()` stays strict and is used only for name validation. `copyDirent` uses `fs.cp` with `preserveTimestamps` and `verbatimSymlinks` for every entry, instead of `Bun.write` for files.
- `runTask()` takes the name to select as a string or a function, so `paste()` can select the first name it actually wrote.
- `reportPathError()` in `lib/navigation.ts` is exported and used by `VirtualExplorer`.
- `SidebarLink.ts` keeps a registry of link paths, with `registerSidebarPath()`, and a computed active path that links subscribe to instead of `$currentPath`. `TrashSidebarLink` registers the trash path, so links above it aren't highlighted inside the trash.
- `moveToTrash` creates `files/` and `info/` once if they're missing.
- Per-mount trash folders (`$topdir/.Trash-$uid`) are still not supported. Items on other drives are moved into the home trash.

## 0.3.5 (2026-11-02)

### Added

- filet takes a start path, such as `filet ~/Downloads`, and opens in that folder instead of your home folder. A file path opens its folder with the file selected. Relative paths resolve against the folder filet was run from, and `~` expands to your home folder. A path that doesn't exist, or can't be opened, opens your home folder and is reported in the footer, the same as in the path bar. Only the first argument is used.
- The sidebar lists drives below the `/` link: drives mounted under `/run/media/$USER` or `/media/$USER`, and drives that aren't mounted, which are dimmed: plugged-in drives with a filesystem, and drives seen mounted since filet started, so an internal drive unmounted from the sidebar can be mounted again. LVM, RAID, ZFS, bcache, swap and LUKS members are left out. Clicking a drive again while it is mounting or ejecting does nothing. Clicking an unmounted drive mounts it with `udisksctl` and opens it. A right-click menu opens or mounts a drive, ejects a removable drive or unmounts any other. Ejecting unmounts the drive, then leaves it if you're browsing it, so a busy drive that can't be unmounted keeps your place. It then powers the drive off, unless another of its partitions is still mounted. If a drive you're browsing is unmounted or unplugged elsewhere, filet returns to your home folder and the footer says it is no longer mounted.

### Changed

- The sidebar's link to `/` is named after your distro, such as CachyOS Linux, from `NAME` in `/etc/os-release` or `/usr/lib/os-release`. It falls back to Root when neither has a name.
- The desktop entry written by `install.sh` passes a path to filet with `%f` and declares `MimeType=inode/directory`, so filet can be picked to open folders from other applications.
- The README names the desktop entry's file as `filet.desktop`, and its From a release commands name 0.3.5.

### Internal

- New `openStartPath()` in `lib/navigation.ts` sets `$currentPath` and `selectName` from the start path before the UI is built, without adding to the back history. `main.ts` passes it `process.argv[2]`, which is the first argument both under `bun run` and in the compiled binary.
- New `reportPathError()` in `lib/navigation.ts` sets the footer notice for a path that can't be opened, used by `goToPath()` and `openStartPath()`.
- `VirtualExplorer` takes `selectName` for its first scan, so the start file is selected.
- New `lib/drives.ts` reads drives from `lsblk -J` into the new `$drives` atom. Every second it checks `/proc/self/mounts` and `/proc/partitions`, runs `lsblk` only when either changes, and rescans a second later so it picks up labels udev probes late. Settle rescans are debounced and skipped at startup. Mount, unmount and power-off run `udisksctl` inside `trackTask`, then rescan. The rescan is the only place that leaves a drive that's gone, and a new mount opens at the mount point it finds.
- New `trackTask()` in `lib/tasks.ts` counts a task and logs its error without refreshing the folder. `runTask()` is built on it.
- New `isInsidePath()` in `lib/navigation.ts`, which `isTrashPath()` now uses.
- New `lib/os.ts` reads `osName` from os-release with top level await.
- New `DriveSidebarLink` component. `SidebarLink` takes a `null` path for a link with nowhere to go, and optional `muted`, `onClick` and `onMenu` options, and unbinds its `$currentPath` listener when it is destroyed.

## 0.3.4 (2026-10-25)

### Changed

- The README's From a release commands name the current release, instead of 0.2.9.

### Internal

- New `bun run archive`, from `src/archive.ts`, packs the built `dist/filet`, `install.sh` and `icon.png` into `dist/Release <version>.tar.xz` for a GitHub release, instead of packing it by hand. It stops with an error naming any file missing from `dist/`, so run `bun run build` first.
- `@opentui/core` is updated to 0.5.17 and `nanostores` to 1.5.5.

## 0.3.3 (2026-10-13)

### Added

- `A` compresses the marked items, or the selected file or folder, into a new archive next to them, also available as Compress in the entry context menu. It asks for the archive's name, prefilled with the folder or file name (without its extension, such as `photos` for `photos.tar.gz`) and `.zip`, or the current folder's name when several items are marked, falling back to `archive.zip`. A suggested name that's taken gets a number, such as `photos-2.zip`. The extension picks the format, in any case: `.zip`, `.tar`, `.tar.gz`, `.tgz`, `.tar.xz`, `.txz`, `.tar.bz2`, `.tbz2`, `.tar.zst` or `.tzst`, listed under the name field. Spaces around the name are trimmed. An unsupported extension, a name containing `/` or an existing file is reported in the footer, and nothing is overwritten. The marks are cleared when the archive starts. A failed archive is removed and reported in the footer, and a new one is selected. An archive that `zip` finished despite files it couldn't read, or that `tar` finished although files changed while being read, is kept and reported in the footer as compressed with warnings, which are logged. Compress does nothing in the trash. Creating `.zip` archives needs `zip`.

### Changed

- Drag Out is now `W`, instead of `A`.
- Delete is now `Delete`, with `D` kept as an alias.
- A failed extract is reported in the footer, as well as logged. When a file or folder named like the archive without its extension already exists, that's reported and nothing is extracted.
- An extract that `unzip` or `tar` finished with warnings keeps the extracted files and is reported in the footer as extracted with warnings, instead of being removed.

### Fixed

- Rename no longer replaces an existing file or folder of the same name, and New File no longer empties an existing file. Rename, New File, New Folder and Compress report a name that is empty, `.`, `..`, contains `/` or already exists in the footer instead of acting on it. A broken symbolic link counts as existing, so it's never replaced or written through. Names may start or end with spaces, and renaming to the current name does nothing.

### Internal

- New `compress()` and `archiveName()` in `lib/archive.ts`. `compress()` runs `zip -qry` or `tar -c` from the items' folder with `./` prefixed names, so names starting with `-` aren't read as options. `tar` gets its compression flag, such as `--zstd`, from `ARCHIVE_FORMATS` rather than guessing it with `-a`, which only recognises lowercase suffixes. `findArchiveExtension()` matches a name against `ARCHIVE_EXTENSIONS` for both extracting and compressing. `runArchiver()` runs the `zip`, `unzip` or `tar` command for both. On the tool's warning exit code (18 for `zip`, 1 otherwise) it keeps the output, sets the footer notice and logs `stderr`. On any other failure it sets the footer notice, removes the partial output (logging, not throwing, if that fails) and throws `stderr`.
- `ARCHIVE_FORMATS` in `lib/consts.ts` maps each archive extension to its `tar` compression flag, starting with `.zip`. `ARCHIVE_EXTENSIONS` is derived from its keys, so a format is only listed once. No extension ends with another, so the order doesn't affect matching.
- `Prompt` takes an optional `hint`, shown in the muted colour under its input. The gap above the buttons is now a top margin on the footer.
- New `canUseName()` in `lib/filesystem.ts` checks a name for `rename()`, `createFile()`, `createFolder()`, `extract()` and `compress()`, setting the footer notice and returning `false` when it can't be used. It uses the new `pathExists()`, which checks with `lstatSync`, so broken symbolic links count, and treats errors other than `ENOENT` as existing.
- `createFile()` writes with `writeFile` and the `wx` flag, so it fails rather than truncating a file created after the check.
- `extract()` builds its folder name with the same `stripExtension()` that `archiveName()` uses.
- New `targetsOutsideTrash()` helper in `lib/shortcuts.ts` for shortcuts that act on the marked items or selection outside the trash. `confirmOutsideTrash()` builds on it.

## 0.3.2 (2026-10-10)

### Added

- `?` opens a Controls dialog listing every keyboard shortcut and mouse control, also available from the keyboard button in the sidebar header. It scrolls with the arrow keys, `J`, `K`, `PageUp`, `PageDown`, `Home`, `End` and the mouse wheel when the terminal is too short to show it all, narrows to fit small terminals, and closes with Close, `Return` or `Escape`.
### Changed

- Context menus are a fixed 30 columns wide, instead of at least 26, so every menu is the same width.

### Fixed

- Context menus stay inside the window near the right and bottom edges, opening above the cursor when there's no room below.
- Dialogs take focus from the path bar or search when they open, so keys pressed in a dialog opened with the mouse, such as `Return` in a Trash confirmation from the context menu, no longer also reach them.
- Pressing `Escape` in a dialog no longer also clears the search.

### Internal

- Every `SHORTCUTS` entry has a `description`. The `controls` shortcut builds the dialog's keyboard rows from the table, formatting each key and alias with `shortcutLabel()`, such as `Up / K`, so new shortcuts appear there automatically. `Controls` takes the rows as an option and doesn't import `lib/shortcuts.ts`, so there's no import cycle.
- The Controls dialog focuses its scroll box and uses its built-in scrolling keys.
- `registerKeyboardShortcuts()` blurs the focused renderable whenever `$dialogOpen` turns on. `Prompt` and `Controls` set `$dialogOpen` before focusing their own input or scroll box.

## 0.3.1 (2026-10-10)

### Added

- `I` opens a Properties dialog for the selected entry, also available as Properties at the bottom of the entry context menu. It shows the type (the MIME type for files), path, size, permissions, owner, group, and modified, accessed and created dates. Permissions include the setuid, setgid and sticky bits, such as `rwxrwxrwt (1777)` for `/tmp`. Owner and group names come from `getent`, so network accounts such as LDAP users are named too. Symbolic links also show their target. Folders, including symbolic links to folders, show their item count and total size, which fill in once `du` finishes. A total that skipped folders `du` couldn't read is marked "some folders unreadable". Closing the dialog stops `du`. The dialog closes with Close, `Return` or `Escape`.

### Internal

- New `readProperties()` in `lib/properties.ts` collects an entry's details with callback `node:fs` calls. It loads the rows once, as soon as `lstat` (and `readlink` for links) returns, with numeric owner and group, then sends single label and value updates as the `getent` names, item count and `du` size arrive in parallel. It takes an `AbortSignal`, which kills `du` through `Bun.spawn`'s `signal` and drops any later results.
- New `Properties` component, built like `Confirmation`, that aborts `readProperties()` when it closes and updates each row's value by label.

## 0.3.0 (2026-10-04)

### Added

- `O` opens a terminal in the current folder, also available as Open in Terminal in the explorer context menu. The new `terminal` config option sets the command, as a string split on spaces or a list of arguments, falling back to `$TERMINAL`, then `xdg-terminal-exec`. An invalid `terminal` is written to the error log. A folder that can't be opened, or a terminal that can't be started or quits with an error within 2 seconds, is reported in the footer and logged.
- Open in Terminal in a folder's context menu opens the terminal in that folder.
- `Y` copies the paths of the marked items, or the selected entry, to the system clipboard, one per line, also available as Copy Path in the entry context menu. It uses the host clipboard where available, and OSC 52 otherwise, so it works over SSH.
- `Ctrl+R` refreshes the current folder, also available as Refresh in the explorer context menu.
- Drag Out in the entry context menu, the same as `A`.

## 0.2.9 (2026-10-04)

### Changed

- The file list only draws the entries on screen, so folders with more than about 16,000 entries, such as `/nix/store`, load fully and scroll smoothly.
- Refreshing after a file operation keeps the current list on screen until the new scan arrives, instead of clearing it first.
- Long names end with `…` where they're cut off.

### Internal

- `ListExplorer` and `DirentLink` are replaced by `VirtualExplorer` and `DirentList`. `DirentList` is a custom `Renderable` that draws the visible rows from `$dirents` in `renderSelf()`, handles clicks, hover and wheel scrolling itself, and owns its `ScrollBarRenderable` as a child. `VirtualExplorer` keeps the folder scanning, sorting, search filtering and explorer menu, and only builds lowercase names for search when a search starts.
- The entry context menu moved from `DirentLink` into its own `DirentMenu` component.
- Right clicking an entry stops the event there, instead of relying on `Menu` to ignore the explorer's menu.
- `DirentList` writes `slider.viewPortSize` after updating the scrollbar, because `ScrollBarRenderable.viewportSize` clamps it against the slider's old range and skips unchanged heights, which left the thumb the wrong size.
- `@opentui/core` is updated to 0.5.14.

## 0.2.8 (2026-10-03)

### Added

- `bg = "transparent"` uses the terminal's own background. Menus and modals stay opaque, using the new `surface` colour, which defaults to black or white depending on `fg`. The code preview palette then follows `fg`.
- Optional `accent` theme colour for marked entries, defaulting to `#0369a1`. Marked entries used `success` before. The README presets and `bun run demo` themes set `accent`, and Sky uses `#ec4899` so marked entries stand out from its blue background.
- Optional `surface` theme colour for menus, prompts and confirmations, defaulting to `bg` made fully opaque, so a partly transparent `bg` doesn't make them see-through.
- A `[theme.syntax]` table overrides the code preview colours for `keyword`, `string`, `comment`, `number`, `function` and `type`.

### Changed

- Unknown keys in `[theme]` and `[theme.syntax]`, and either one not being a table, are written to the error log. A typo like `acent` was silently ignored before.
- Confirmations and prompts no longer tint the screen behind them with a 10% white overlay, which looked wrong on semi-transparent terminals and didn't show on light themes.
- Scrollbars in the file list and preview follow the theme. The track is transparent instead of a fixed dark grey, so `bg = "transparent"` shows through it, and the thumb is `fg` at 50%.

### Fixed

- Theme colours written as short (`#fff`) or 8-digit hex no longer turn the hover, selected, marked and pressed shades magenta.
- An invalid theme colour falls back to its default and is written to the error log, instead of printing a warning over the UI.

### Internal

- `ThemeType` uses semantic tokens (`hover`, `selected`, `active`, `pressed`, `fg_inverse`, `muted`, `input_bg`, `transparent`, `scrollbar_thumb`, `scrollbar_track`, `surface`, `marked`, `marked_selected`, `success_pressed`, `danger_pressed`) instead of `*_light` and `*_dark`. `bg_light` and `bg_dark`, which were built from `fg`, are gone. Components use `theme.transparent` instead of `undefined` or `"transparent"` for no background.
- Shades are built from parsed `RGBA` values with `withAlpha()` instead of appending alpha to the hex string.
- `[theme]` and `[theme.syntax]` are checked by one `parseColorTable()` in `lib/config.ts`. The syntax palettes moved there from `lib/syntax.ts`, and `theme.syntax` holds every syntax colour, so `syntaxStyles()` only maps them to styles.
- `tsconfig.json` enables `exactOptionalPropertyTypes`, `noImplicitReturns` and `forceConsistentCasingInFileNames`. `LogEntry` fields and `PreviewSidebar`'s `_path` and `_timeout` are typed `| undefined` to match.

## 0.2.7 (2026-10-03)

### Added

- Mark several files and folders with `Space`, which also selects the entry below, or with `Ctrl+click`. Marked entries are highlighted in the theme's success colour, and the footer shows how many are marked.
- Cut, copy, trash, delete and drag and drop (`A`) act on all marked entries, or on the selected entry when nothing is marked. Open, preview, rename, extract and restore still act on the selected entry only. Confirmations name the entry, or say "N items" when there are several.
- `ripdrag` receives every marked entry at once.

### Changed

- `Escape` clears the marks first, and the selection on the next press.
- A plain left click clears the marks. Right clicking an unmarked entry clears them before opening its menu, so the menu acts on that entry.
- Marks are cleared when you change folder, and when you cut or copy. After a refresh, marks stay on entries that still exist.
- Entries hidden by the search keep their marks but are not acted on or counted until they are visible again.
- Paste, trash and delete try every item and show "Couldn't <action> <name>" or "Couldn't <action> N items" in the footer when some fail, instead of stopping at the first error. Failed items stay marked, and failed pastes stay on the clipboard so `Ctrl+V` retries only those.
- A multi-item paste checks every destination first, and pastes nothing if any name already exists.
- The clipboard footer shows "Copied N items" or "Cut N items" for several entries.

### Fixed

- Moving an item to trash no longer leaves an orphaned `.trashinfo` file when the move fails.

### Internal

- `$copyDirent` and `$cutDirent` are replaced by the `$copyDirents` and `$cutDirents` lists. New `$markedNames` store of marked names, a `$markedDirents` computed store of the visible marked entries, and `clearMarks()` and `describeDirents()` in `lib/store.ts`.
- `eachDirent()` in `lib/filesystem.ts` runs a batch, logs each failure, sets the footer notice and returns the failed items. `copy`, `cut`, `remove`, `moveToTrash` and `dragOut` take lists.
- Shortcuts that use marks are wrapped with `withTargets()`, and trash and delete share `confirmOutsideTrash()`.

## 0.2.6 (2026-10-01)

### Added

- `Left` or `H` goes up to the parent folder and selects the folder you came from. It stops at the top of the trash. `Right` or `L` opens the selected folder, and does nothing on files or in the trash.

### Changed

- Restore from trash is `Ctrl+Z` again instead of `Z`, matching the common undo shortcut.

### Fixed

- Restore (`Ctrl+Z` and the context menu item) only works on items directly in the trash. Inside a trashed folder or the trash's own `files` and `info` folders, it could restore the wrong item or the whole trash.
- Keyboard shortcuts are ignored while a context menu is open, so they no longer act on a file behind the menu or change folder under it.

## 0.2.5 (2026-10-01)

### Added

- The path bar expands `~` and `~/` to the home folder.
- The footer shows "<path> does not exist", or "Can't open <path>" for other errors, when the path bar can't open a path. It takes priority over the clipboard message, and clears on the next path bar entry, folder change, copy or cut.
- `.jsonl` files show the JSON icon.
- `bun run screenshots` regenerates the README screenshots with VHS, and `bun run demo [dark|ivory|sky|fuchsia]` runs filet in a bubblewrap sandbox with a fake `/home/demo` home folder, so neither shows your username, files or config. See Screenshots in the README.

### Changed

- Rename, New File and New Folder prompts focus their input when they open, so you can type straight away.
- Code previews use a light syntax highlighting palette on light themes, and the theme's `fg` for plain text, variables and punctuation.
- README screenshots are generated by `scripts/screenshots.tape` instead of edited by hand.
- Path bar entries that do not exist are no longer written to the error log, since the footer reports them. Other path bar errors are still logged.

### Fixed

- On light themes, the path bar text, search text and placeholder, input cursors, confirmation and prompt text, and plain text previews were drawn in a light default color and were unreadable.
- Folders whose path only starts with the trash path, such as `Trash-old`, are no longer treated as trash.
- `trash_path`, `logs_path` and bookmark `mount` values in the config can start with `~` and end with `/`. Bookmarks ending in `/` now highlight in the sidebar when open.

### Internal

- `syntaxStyles()` moved from `lib/consts.ts` to `lib/syntax.ts`, and picks its palette from the brightness of `theme.bg`. The style is still built once, on the first code preview.
- New `$notice` store, and a `$footerText` computed store over `$notice`, `$copyDirent` and `$cutDirent` that `ExplorerFooter` subscribes to instead of each store separately.
- Config paths are normalised once when the config loads, by `normalizePath()` in `lib/config.ts`. `expandHome()` moved there from `lib/navigation.ts` and is shared with the path bar.
- Keys that run a shortcut call `preventDefault()`, so they don't also reach an input the shortcut focuses.
- New `scripts/demo.sh` and `scripts/screenshots.tape`, with `demo` and `screenshots` scripts in `package.json`.

## 0.2.4 (2026-09-30)

### Added

- Preview sidebar on the right, opened from the new Preview context menu item and toggled with `P`. It starts closed and stays open until closed with `P` or its close button, previewing each file you select. It hides on narrow windows. The menu item only shows on files while the sidebar is closed.
- JSON files preview with syntax highlighting.
- `Up` and `Down`, or `K` and `J`, move the selection through the explorer and scroll it into view. They stop at the first and last entry, and only move through search matches.
- Files over 1 MB, binary files, and special files such as sockets and pipes are not previewed. Broken symlinks and unreadable files show "No Preview".

### Changed

- Shortcuts are single letters, except `Ctrl+X`, `Ctrl+C` and `Ctrl+V` for cut, copy and paste. Rename is `R`, New File `N`, New Folder `F`, Trash `T`, Restore `Z`, Delete `D`, Extract `E` and Drag `A`. Letters held with Alt are ignored, and letters typed with Shift or Caps Lock still work.
- Double click and `Return` open files in their default application, or run them if they are executable. Folders still open in the explorer.
- Typing a file path into the path bar opens its folder with the file selected, without adding the file to the back history. Relative paths such as `./notes.txt` or `..` resolve against the current folder. A path that does not exist is logged, and the explorer stays on the current folder. The path bar shows the current folder again whenever it loses focus, including after `Escape`.
- Bookmarks that point at a file open its folder with the file selected.
- The preview loads a selection straight away, but while the selection keeps changing, such as when holding `J`, it only loads the last one.
- Renaming, creating or pasting a file or folder selects it afterwards.
- Refreshing after a file operation keeps the selection until the folder is read again, so the preview no longer reloads.
- New File, New Folder and Paste are always available, since the explorer no longer switches to a preview.

### Fixed

- Symlinks to folders open, sort and show icons as folders. A folder waits at most 100 ms for its symlinks, so a link into an unresponsive mount does not keep it from showing.
- Up and down keys no longer also scroll the explorer or preview after clicking in them.
- Images over 25 megapixels or 16384 pixels a side, the limit of the image decoder, show "Image Too Large To Preview" instead of an empty preview. Image formats the decoder does not support show "No Preview".
- `.svg` files preview as highlighted XML source, since the image decoder cannot draw them. `.avif` and `.ico` are no longer treated as images.

### Removed

- `Ctrl+Space`, which is now the same as `Return`.

### Internal

- New `PreviewSidebar` component and `$previewOpen` store, and `Preview` checks the file with `stat` before reading it. Binary files are detected from their first 8000 bytes before decoding.
- New `Message` component for the dim placeholder text in the explorer and previews.
- Path bar input is resolved by `goToPath()` in `lib/navigation.ts`. The entry to select after a navigation or refresh is passed with `refresh(select)` or `runTask(task, select)` and read once with `takeSelectName()`.
- `syntaxStyles()` builds its style once, instead of leaking native memory on each code preview.
- `$previewing` store and the `inDirectory()` shortcut wrapper removed.
- `readFolder()` and `isFolder()` in `lib/navigation.ts` treat symlinks to folders as folders, and `canPreview()` is shared by the preview shortcut and sidebar. File operations still act on the link itself.
- `PREVIEW_MAX_SIZE`, `PREVIEW_DELAY`, `SYMLINK_TIMEOUT`, `BINARY_CHECK_SIZE`, `SIDEBAR_MIN_WIDTH` and `PREVIEW_MIN_WIDTH` in `lib/consts.ts`.

## 0.2.3 (2026-09-29)

### Added

- Errors are saved to a JSON Lines file per day in `~/.local/state/filet/logs`, with a local timestamp. The folder can be changed with the new `logs_path` config value.
- Logs section in the README, covering the log location, format and reading logs with `jq`.

### Changed

- Default config values live in `lib/config.ts`, and the bundled `config.toml` is removed. A user config at `~/.config/filet/config.toml` still overrides any of them.
- Errors in the console are shown as the same JSON line that is saved to the log file.

### Internal

- Log timestamps and file names use `Temporal` instead of hand-written date formatting.
- Default trash and logs paths are `TRASH_PATH` and `LOGS_PATH` in `lib/consts.ts`.

## 0.2.2 (2026-09-28)

### Added

- Extract `.tar`, `.tar.gz`, `.tgz`, `.tar.xz`, `.txz`, `.tar.bz2`, `.tbz2`, `.tar.zst`, `.tzst` and `.zip` archives from the context menu or with `Ctrl+E`, using `tar` and `unzip`. Archives unpack into a folder named after them, existing folders are never overwritten, and a failed extract removes its partial folder.
- Requirements section in the README.

### Changed

- Context menus are wider.
- Creating a file or folder shows in the tasks counter.
- Paste and extract collisions are logged as errors, like restore.

### Fixed

- Shortcuts follow the context menus in the trash. Trash, Delete and Extract are blocked there, and Restore is blocked everywhere else.
- Rename, delete and trash actions refresh the view even when they fail.
- File icons no longer use Windows path rules to find the extension.

### Internal

- `lib/filesystem.ts` split into `trash.ts`, `archive.ts`, `ripdrag.ts` and `icons.ts`.
- New `runTask()` in `lib/tasks.ts` handles the task counter, error logging and refresh for every file operation, including creating files and folders.
- Shortcuts can declare a `when` check, which guards the key binding and sets the context menu item visibility.
- Trash folder paths are defined once in `lib/config.ts`.

## 0.2.1 (2026-09-27)

### Removed

- Display type button and the `display_type` config value. The explorer is always a list.

### Changed

- Long names are truncated in the list.
- Markdown files preview as highlighted source with line numbers.
- Search is faster in large folders, as it hides non-matching entries instead of rebuilding the list.
- Folders with over 1000 entries are now sorted too.
- The selection stays on the same entry after a paste, trash or other refresh.
- Changing the selection only restyles the old and new rows.
- Opening a folder reads it with one call instead of two.

### Fixed

- File operations no longer reset the path bar or re-highlight the sidebar.
- A preview that finishes loading after you navigate away no longer draws into the new view.
- Preview file type detection ignores extension case.
- The Open menu item shows its real shortcut, `Ctrl+Space`.
- New File, New Folder and Paste are disabled while previewing a file, from both the menu and the keyboard.

### Internal

- Each action is defined once in `lib/shortcuts.ts`. The menus and double click use it, and the menu labels come from the key bindings.
- Navigation clears the search itself, so the explorer no longer tracks which folder it loaded.
- `Preview` takes its path as an option.
- `ListExplorer` no longer keeps the entry list as a field, and its context menu has moved into `showMenu()`.
- File operations use a dedicated refresh signal instead of re-notifying the current path.
- New `IconButton` component shared by the back, forward, empty trash and search buttons.
- `isTrashPath()` helper and trash icon constants replace repeated checks and glyphs.
- Path bar handles Escape only while focused.
- `sortLinks` renamed to `sortDirents`, plus small cleanups in `DirectorySearch`, `Divider` and `log.ts`.

## 0.2.0 (2026-09-27)

### Added

- Directory search: filter the current folder by name from the header. The filter stays through file operations, clears when closed or on navigation, and shows "No matches" when nothing matches.
- Errors are logged with their code, syscall and path.

### Changed

- Empty Trash button is icon-only.
- Header has a divider before the search and display buttons.
- Path bar is narrower and highlights when focused.

### Fixed

- Enter only navigates to the path bar's value when the path bar is focused.
- Navigating quickly no longer shows an older folder's contents.

### Internal

- `DisplayTypeToggle` renamed to `DisplayTypeButton`.
- `Divider` supports a vertical option.
- `ListExplorer` directory loading moved into one reusable method.
- Search filters loaded entries in memory instead of re-reading the directory.

## 0.1.9 (2026-09-26)

### Added

- Restore from trash (context menu and `Ctrl+Z`).
- Sidebar hides on narrow windows.
- File and folder icons in the explorer, including certificate files.

### Changed

- Cut, paste and move to trash use rename, so moves on the same drive are instant.
- Sidebar tasks counter shows running operations and hides when idle.
- Bookmarks section hides when no bookmarks are set.
- Shortcut labels are capitalised, and the README lists `Ctrl+Z`.
- Updated `@opentui/core`, `nanostores` and `typescript`.

### Fixed

- Pasting into the source folder no longer empties or deletes the file.
- Pasting no longer overwrites an existing file or folder.
- Copy and cut now cancel each other.
- View refreshes after a failed paste.
- Tasks count decrements when an operation fails.
- Trash icon resets after restoring the last item.
- Renderer start-up errors are logged.

### Internal

- Keyboard shortcuts moved to `lib/shortcuts.ts` as a key map, removing circular imports.
- Constants moved to `lib/consts.ts`, and `lib/home.ts` removed.
- `Sidebar` rewritten and the unused `Component` class removed.
- `Button` cleaned up.
- `.fallow` added to `.gitignore`.
