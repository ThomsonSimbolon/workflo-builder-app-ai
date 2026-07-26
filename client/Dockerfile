FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ARG NEXT_PUBLIC_API_URL=http://localhost:5065
ARG NEXT_PUBLIC_SOCKET_URL=http://localhost:5065

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SOCKET_URL=$NEXT_PUBLIC_SOCKET_URL

RUN npm run build

EXPOSE 5175

CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "5175"]
