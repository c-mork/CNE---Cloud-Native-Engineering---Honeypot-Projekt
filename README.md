# CNE - Cloud Native Engineering - Honeypot Projekt
University project by Chantal Mork

# 🐾 The PollyPod 🐾
Welcome to my beginner coding project:  **The PollyPod!**

## Project tldr
I am developing a cloud-based honeypot with the goal to detect attack attempts, log them in a structured manner, and analyze the collected data through a web-based dashboard. 
The honeypot is implemented as a containerized application, automatically built through a CI/CD pipeline, and deployed to the cloud. The project is being developed as a functional Minimum Viable Product (MVP) that can also run locally using the same environment as the cloud deployment.

For an in-depth guide on how everything works and how to set it up yourself, please check out the [wiki](https://github.com/c-mork/CNE---Cloud-Native-Engineering---Honeypot-Projekt/wiki). The wiki includes an introduction to honeypots, explanations of the underlying concepts, references, and additional documentation and setup guidelines.

## Techstack:
* **Backend:**           Python 3.12 + FastAPI
* **Database:**          PostgreSQL
  * Cloud-hosted with [NEON](https://neon.com/)
  * Local database administration with [pgAdmin](https://www.pgadmin.org/)
* **ORM:**               SQLAlchemy 2.1.6
* **Frontend:**          React + Vite
  * Hosted with [Firebase](https://firebase.google.com/)
* **Local Development:** Docker Compose - Docker Desktop
* **Cloud Hosting:**     Google Cloud Run
* **CI/CD:**             GitHub Actions
* **Geo Location:**      [MaxMind](https://www.maxmind.com/en/home) - GeoLite2


# A little Disclaimer!
Please remember that this is a semi-beginner project!
The code will not be perfect, and once the project is finished, I will most likely not continue updating it to maintain professional standards. Sadly, I won't have the time to constantly improve and maintain everything, unless I develop a personal interest in doing so. This is primarily a university project and a learning experience, so please keep that in mind when looking through the code. 


The project is currently under development and is not finished yet!
17.12.2026 🐾
