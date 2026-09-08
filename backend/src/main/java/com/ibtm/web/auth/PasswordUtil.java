package com.ibtm.web.auth;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;

/*
    Encriptação simples da palavra-passe — SHA-256 com "sal"
    (salt) próprio por utilizador, sem precisar de trazer o Spring
    Security só para isto (que bloquearia todos os endpoints
    públicos do site por omissão, exigindo reconfigurar tudo).

    Formato guardado na base de dados: "sal:hash", ambos em Base64.
*/
public final class PasswordUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    private PasswordUtil() {
    }

    public static String hash(String rawPassword) {
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        String saltEncoded = Base64.getEncoder().encodeToString(salt);
        return saltEncoded + ":" + hashWithSalt(rawPassword, saltEncoded);
    }

    public static boolean matches(String rawPassword, String storedHash) {
        if (storedHash == null || !storedHash.contains(":")) {
            return false;
        }
        String[] parts = storedHash.split(":", 2);
        String saltEncoded = parts[0];
        String expectedHash = parts[1];
        return hashWithSalt(rawPassword, saltEncoded).equals(expectedHash);
    }

    private static String hashWithSalt(String rawPassword, String saltEncoded) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            digest.update(Base64.getDecoder().decode(saltEncoded));
            byte[] hashed = digest.digest(rawPassword.getBytes());
            return Base64.getEncoder().encodeToString(hashed);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 não disponível", e);
        }
    }
}
