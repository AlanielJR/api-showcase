"use client";

import SwaggerUI from "swagger-ui-react";
import "swagger-ui-react/swagger-ui.css";

interface Props {
  url: string;
}

export default function SwaggerUIWrapper({ url }: Props) {
  return (
    <SwaggerUI
      url={url}
      docExpansion="list"
      defaultModelsExpandDepth={1}
      displayRequestDuration
      tryItOutEnabled
    />
  );
}
