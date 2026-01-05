ALTER TABLE `products` ADD `isOnSale` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `isPromotional` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `userAddresses` ADD `recipientName` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `userAddresses` ADD `postalCode` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `tier` enum('bronze','silver','gold') DEFAULT 'bronze' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `cumulativeSpent` decimal(10,2) DEFAULT '0.00' NOT NULL;