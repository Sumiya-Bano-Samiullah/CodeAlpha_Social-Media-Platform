create database if not exists codealpha_social;
use codealpha_social;
-- 1. Users Table
create table if not exists users(
    user_id int auto_increment primary key,
    user_name varchar(50) not null unique,
    user_email varchar(100) not null unique,
    user_password varchar(255) not null,
    user_bio text,
    user_created_at timestamp default current_timestamp
);
-- 2. Posts Table
create table if not exists posts(
    post_id int auto_increment primary key,
    user_id int not null,
    post_content text null,
    post_image_url varchar(255) null,
    post_created_at timestamp default current_timestamp,
    foreign key (user_id) references users(user_id) on delete cascade
);
-- 3. Comments Table
create table if not exists comments(
    comment_id int auto_increment primary key,
    post_id int not null,
    user_id int not null,
    comment_text text not null,
    comment_created_at timestamp default current_timestamp,
    foreign key (post_id) references posts(post_id) on delete cascade,
    foreign key (user_id) references users(user_id) on delete cascade
);
-- 4. Likes Table
create table if not exists likes (
    user_id int not null,
    post_id int not null,
    primary key (user_id, post_id),
    foreign key (user_id) references users(user_id) on delete cascade,
    foreign key (post_id) references posts(post_id) on delete cascade
);
-- 5. Followers Table
create table if not exists followers (
    follower_id int not null,
    following_id int not null,
    primary key (follower_id, following_id),
    foreign key (follower_id) references users(user_id) on delete cascade,
	foreign key (following_id) references users(user_id) on delete cascade
);

ALTER TABLE followers 
ADD COLUMN status ENUM('pending', 'accepted') DEFAULT 'pending';
