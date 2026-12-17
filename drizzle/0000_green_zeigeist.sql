CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`qty` integer NOT NULL,
	`price` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL,
	FOREIGN KEY (`uid`) REFERENCES `players`(`uid`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `players` (
	`uid` text PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`code` text NOT NULL,
	`day` text NOT NULL,
	`used` integer DEFAULT 0 NOT NULL,
	`spent` integer DEFAULT 0 NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`active` integer DEFAULT 0 NOT NULL,
	`progress` integer DEFAULT 0 NOT NULL,
	`stamp` integer DEFAULT 0 NOT NULL,
	`running` integer DEFAULT 0 NOT NULL,
	`sleep` integer DEFAULT 0 NOT NULL,
	`failures` integer DEFAULT 0 NOT NULL,
	`blocked` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_code_unique` ON `players` (`code`);--> statement-breakpoint
CREATE TABLE `store` (
	`id` integer PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`a` integer DEFAULT 15 NOT NULL,
	`b` integer DEFAULT 25 NOT NULL,
	`c` integer DEFAULT 50 NOT NULL,
	`info` text DEFAULT '' NOT NULL
);
