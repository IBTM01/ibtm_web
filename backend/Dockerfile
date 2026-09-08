# ---------- 1ª fase: compilar com Maven ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copiar primeiro só o pom.xml para o Docker poder guardar em cache
# as dependências — só volta a descarregá-las se o pom.xml mudar,
# não sempre que uma linha de código mude.
COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# ---------- 2ª fase: só correr, imagem final pequena ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Pasta dos ficheiros enviados (fotos/vídeos) — ver aviso no
# DEPLOYMENT.md sobre isto não sobreviver a reinícios em hospedagens
# gratuitas sem disco persistente.
RUN mkdir -p /app/uploads

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8090
ENTRYPOINT ["java", "-jar", "app.jar"]
