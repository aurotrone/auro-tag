#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { AuroTagInfrastructureStack } from "../lib/aurotag-infrastructure-stack.js";
import { AuroTagStack } from "../lib/aurotag-stack.js";

function contextBoolean(app: cdk.App, key: string, fallback: boolean): boolean {
  const value = app.node.tryGetContext(key);
  if (value === undefined) return fallback;
  if (typeof value === "boolean") return value;
  return String(value).toLowerCase() === "true";
}

const app = new cdk.App();
const appName = app.node.tryGetContext("appName") ?? "aurotag";
const environment = app.node.tryGetContext("environment") ?? "production";
const account = process.env.CDK_DEFAULT_ACCOUNT;
const region = process.env.CDK_DEFAULT_REGION;
const stackEnvironment = account && region
  ? { account, region }
  : undefined;
const sharedCluster = contextBoolean(app, "sharedCluster", false);

if (sharedCluster) {
  const infrastructure = new AuroTagInfrastructureStack(
    app,
    `${appName}-shared`,
    {
      appName,
      env: stackEnvironment,
      description: "Shared AuroTag VPC integration and ECS cluster",
    },
  );

  new AuroTagStack(app, `${appName}-${environment}`, {
    cluster: infrastructure.cluster,
    env: stackEnvironment,
    description: "AuroTag runtime and agent on ECS Fargate with Datadog log forwarding",
  });
} else {
  new AuroTagStack(app, `${appName}-${environment}`, {
    env: stackEnvironment,
    description: "AuroTag runtime and agent on ECS Fargate with Datadog log forwarding",
  });
}
