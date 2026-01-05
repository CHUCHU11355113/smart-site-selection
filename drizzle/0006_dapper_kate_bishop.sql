ALTER TABLE `orders` ADD `pickupCode` varchar(10) NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `couponId` int;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_couponId_coupons_id_fk` FOREIGN KEY (`couponId`) REFERENCES `coupons`(`id`) ON DELETE no action ON UPDATE no action;