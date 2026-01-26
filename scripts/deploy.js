import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    console.log("Deploying FreelancingPlatform contract...");

    // 1. Deploy Contract
    const FreelancingPlatform = await hre.ethers.getContractFactory("FreelancingPlatform");
    const freelancingPlatform = await FreelancingPlatform.deploy();
    await freelancingPlatform.waitForDeployment();
    const address = await freelancingPlatform.getAddress();

    console.log("FreelancingPlatform deployed to:", address);

    // 2. Save Address & ABI to Frontend
    const frontendDir = path.join(__dirname, "../frontend/src");
    if (!fs.existsSync(frontendDir)) {
        console.error("Frontend directory not found. Please ensure you are in the project root.");
        return;
    }

    // We will save to frontend/src/config.json for easy import
    const configPath = path.join(frontendDir, "config.json");

    // Get ABI from artifacts
    const artifact = await hre.artifacts.readArtifact("FreelancingPlatform");

    const config = {
        address: address,
        abi: artifact.abi
    };

    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log(`Config saved to ${configPath}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
