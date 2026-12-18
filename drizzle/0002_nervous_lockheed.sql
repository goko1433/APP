CREATE TABLE `logins` (
	`token` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`expires` integer NOT NULL,
	`revision` integer NOT NULL,
	FOREIGN KEY (`uid`) REFERENCES `players`(`uid`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `throttle` (
	`key` text PRIMARY KEY NOT NULL,
	`until` integer NOT NULL,
	`hits` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `players` ADD `salt` text;--> statement-breakpoint
ALTER TABLE `players` ADD `digest` text;--> statement-breakpoint
ALTER TABLE `players` ADD `rescue` text;--> statement-breakpoint
ALTER TABLE `players` ADD `revision` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `players` ADD `lastPlay` text;--> statement-breakpoint
ALTER TABLE `players` ADD `streak` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `players` ADD `best` integer DEFAULT 0 NOT NULL;