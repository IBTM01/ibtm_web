package com.ibtm.web.cloudbox;

import org.springframework.http.HttpStatus;

public class CloudBoxException extends RuntimeException {

    private final HttpStatus status;

    public CloudBoxException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
