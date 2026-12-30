---
title: "Start Your Linux Command-Line Friendship"
excerpt: "New to the Linux command-line? This simple Vagrant setup provides a hands-on way to explore essential tools like locate, tree, nmap, and more. Whether you're navigating files, managing processes, or analyzing networks, this guide helps you build confidence and efficiency."
searchTitle: "Linux Command-Line Tools for Beginners"
searchDescription: "New to the Linux command line? Tools for finding files, seeing what is running and working with text, with examples to try."
topic: "engineer"
related:
  - security-testing
  - my-debian-setup
  - my-macos-setup
date: "2022-03-01"
lastModified: "2026-12-30"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

A few years ago, I put together a quick [Vagrant](https://www.vagrantup.com/) setup to introduce some people to the joy of the Linux command-line.

[GitHub Repository: Command-Line Tools Buzz Session](https://github.com/svo/command-line-tools-buzz-session)

It is intended for absolute beginners. If you have the love already, move right along, nothing to see here.

## Getting the Tools

The setup in the repository gives you a virtual machine with everything installed, so you can try things without worrying about your own computer.

If you already have a Debian or Ubuntu machine, you can install the tools there instead. The ones not in this list come with the system:

```bash
sudo apt-get install locate ncdu tree psmisc nmap lsof mc wondershaper jq
```

## Finding Things

- **locate** - Finds files by a part of their name. It looks in an index, which makes it quick, and `sudo updatedb` brings that index up to date.

  ```bash
  locate sshd_config
  ```

- **find** - Finds files by looking through the directories themselves. It is slower, but never out of date, and it can search by type, size or age as well as by name.

  ```bash
  find /etc -name "*.conf"
  ```

- **tree** - Shows a directory and everything below it.

  ```bash
  tree /etc/apt
  ```

- **ncdu** - Shows what is using your disk, largest first. Use the arrow keys to look inside a directory, and **q** to quit.

  ```bash
  ncdu /var
  ```

## Moving Around

- **cd** - Goes to a directory. With a dash, as in `cd -`, it takes you back to the one you were in before.
- **pushd** and **popd** - Go to a directory and remember where you came from, then go back there.

  ```bash
  pushd /var/log
  popd
  ```

- **mc** - Midnight Commander, a file manager for the command-line. Press **F10** to quit.

## Seeing What Is Running

- **pstree** - Shows the running processes as a tree, so you can see which one started which.
- **lsof** - Shows which process has a file or a network port open. This one asks who is using port 22:

  ```bash
  sudo lsof -i :22
  ```

- **watch** - Runs a command again every two seconds and shows you the latest result. Press **Ctrl+C** to stop.

  ```bash
  watch date
  ```

- **time** - Tells you how long a command took.

  ```bash
  time ls
  ```

## Seeing Who Else Is Here

- **who** - Lists the users who are logged in, and the terminal each of them is using.
- **w** - Does the same, and shows what they are doing.
- **write** - Sends a message to one of them, using the name and terminal that **who** gave you. Type your message, then press **Ctrl+D** to finish.

  ```bash
  write <username> <terminal>
  ```

## Working With Text

- **cut** - Takes one part out of every line. Here, the lines are split at each colon and the first part is the name of a user:

  ```bash
  cut -d':' -f 1 /etc/passwd
  ```

- **jq** - Takes the part you want out of some JSON. This prints `"Ada"`:

  ```bash
  echo '{"name": "Ada", "role": "engineer"}' | jq '.name'
  ```

## Looking at the Network

- **nmap** - Shows which ports are open on a machine. Only point it at machines that are yours, or that you have permission to scan. There is more on this in my [security testing project](/posts/security-testing).

  ```bash
  nmap localhost
  ```

- **wondershaper** - Limits how fast a network adapter can go, which is handy for seeing what a slow connection feels like. This limits **eth0** to 1024 kilobits per second down and 256 up, and then removes the limit:

  ```bash
  sudo wondershaper eth0 1024 256
  sudo wondershaper remove eth0
  ```

## Putting Them Together

This is where the joy is. Each tool does one small thing, and the `|` character passes what one of them prints on to the next. **xargs** helps by turning that into arguments for another command:

```bash
find /etc -name "*.conf" | xargs wc -l | sort -n
```

**find** lists the configuration files, **xargs** hands them to **wc**, which counts the lines in each, and **sort** puts them in order, with the longest just above the total.

When you want to know what else a tool can do, ask it: `man find` opens the manual, and **q** closes it again.
