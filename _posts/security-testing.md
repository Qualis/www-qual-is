---
title: "Learn About Black Hats by Putting on a White One"
excerpt: "Learn cybersecurity by doing with this hands-on security testing project. Using Vagrant and Docker, you'll explore real-world attack scenarios in a controlled environment. Test vulnerabilities, run reconnaissance, and strengthen your security skills."
searchTitle: "Hands-On Security Testing with Vagrant and Docker"
searchDescription: "Learn security testing by doing it. Vagrant and Docker give you an attack machine and a vulnerable target for scans, brute force and more."
topic: "engineer"
related:
  - command-line-tools
  - the-three-day-wait
date: "2022-02-26"
lastModified: "2026-12-30"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

I am in no way an expert in this field, but I thought it might prove interesting to set up a small project for developers to use a "learning by doing" approach to understanding cybersecurity. You attack a machine that is yours to break, see what happens, and then work out how you would have stopped it.

[GitHub Repository: Security Testing](https://github.com/svo/security-testing)

## What You Get

The project uses [Vagrant](https://www.vagrantup.com/) and [Docker](https://www.docker.com/) to build a small network on your own computer:

1. **Attack Container**: has common security testing tools installed, to identify and exploit vulnerabilities.
2. **Victim Container**: is there to be attacked.
3. **Vulnerable applications**: [Juice Shop](https://owasp.org/www-project-juice-shop/), [WebGoat](https://owasp.org/www-project-webgoat/) and Hackazon, which are websites with security holes put there on purpose.

The [examples](https://github.com/svo/security-testing/tree/main/examples) are short scripts. Some carry out an attack, and others let you watch what it does to the victim.

## Setting Up the Environment

1. Install [Vagrant](https://www.vagrantup.com/), [Docker](https://www.docker.com/) and [Ansible](https://www.ansible.com/).
2. Clone the repository:
   ```bash
   git clone https://github.com/svo/security-testing.git
   cd security-testing
   ```
3. Start the containers:
   ```bash
   vagrant up --no-parallel
   ```
4. Access the machines:
   - Attack Container: **vagrant ssh**
   - Victim Container: **vagrant ssh victim**

## A First Session

These four steps follow the order an attacker might: find the machines, find a way in, try it, and then see what happens when you simply ask for too much. Run them on the Attack Container. Each one is also a script in the **examples** directory.

### 1. Find the Machines

```bash
nmap -sn 10.6.6.0/24
```

This asks every address in the network whether anything is there, and lists the ones that answer. The victim is **10.6.6.7**.

**What it teaches you:** an address that nobody has told anyone about is not hidden.

### 2. Find the Open Ports

```bash
nmap -Pn -p- 10.6.6.7
```

This tries all 65,535 TCP ports on the victim. Each open one is a service that somebody could talk to, and SSH on port 22 is what the next step goes after.

**What it teaches you:** know what you are running. Close the ports you do not need, and limit who can reach the rest.

### 3. Guess a Password

From the **examples/ncrack** directory:

```bash
ncrack -p 22 --user vagrant -P ../dictionary.txt 10.6.6.7
```

This tries to log in over SSH as **vagrant**, using a short list of common account names as the passwords. The victim's password is the same as its username, so it does not take long.

**What it teaches you:** a password that is in a list is not a secret. Use keys rather than passwords for SSH, and limit how often somebody can try.

### 4. Ask for Too Much

Open a second session on the Attack Container. In one, start **monitor.sh** from the **examples/ab** directory, which shows how long Juice Shop takes to answer. Then run the attack in the other:

```bash
ab -c 1000 -n 10000 http://10.6.6.9:3000/
```

This sends 10,000 requests, 1,000 at a time. Watch the response times in the first session while it runs.

**What it teaches you:** nothing here is clever, and no vulnerability is needed. Rate limits, timeouts and caching are security features too.

## The Tools

The project introduces these tools:

- **nmap** - Port and IP scans/enumeration
- **dnsmap**, **dnsrecon** - Domain name discovery
- **theHarvester** - User information harvesting
- **arachni**, **skipfish**, **htcap**, **wapiti** - Web security reconnaissance
- **ncrack** - Brute force authentication attack
- **mitmproxy** - Man-in-the-middle attacks
- **slowhttptest**, **hping3**, **ab** (Apache Bench), **dig**, **mz** (Mausezahn) - Denial of service attacks

## Only Attack What Is Yours

This project is for learning. Using these tools on systems without permission is illegal and unethical, so keep them pointed at the containers provided.

I hope the project proves interesting.
