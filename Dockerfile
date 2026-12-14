FROM sztanko/solsticestreets_base:latest

# Dev container extras: infrastructure tooling for .infrastructure/ and Node for site/.
RUN apt-get update \
 && apt-get install -y --no-install-recommends unzip gnupg lsb-release htop \
 && curl -fsSL https://apt.releases.hashicorp.com/gpg | gpg --dearmor -o /usr/share/keyrings/hashicorp.gpg \
 && echo "deb [signed-by=/usr/share/keyrings/hashicorp.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" > /etc/apt/sources.list.d/hashicorp.list \
 && apt-get update && apt-get install -y terraform \
 && curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && apt-get install -y nodejs \
 && rm -rf /var/lib/apt/lists/*
RUN cd /tmp && curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o awscliv2.zip \
 && unzip -q awscliv2.zip && ./aws/install && rm -rf aws awscliv2.zip

ADD .devcontainer /.devcontainer
RUN pip install -r /.devcontainer/requirements.dev.txt
RUN /.devcontainer/install.sh
