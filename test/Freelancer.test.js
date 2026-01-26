import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

describe("FreelancingPlatform", function () {
    let FreelancingPlatform;
    let freelancingPlatform;
    let owner, freelancer, otherAccount;

    beforeEach(async function () {
        [owner, freelancer, otherAccount] = await ethers.getSigners();
        FreelancingPlatform = await ethers.getContractFactory("FreelancingPlatform");
        freelancingPlatform = await FreelancingPlatform.deploy();
    });

    describe("Deployment", function () {
        it("Should start with 0 offers", async function () {
            const offers = await freelancingPlatform.getAllOffers();
            expect(offers.length).to.equal(0);
        });
    });

    describe("Create Offer", function () {
        it("Should create an offer with correct details", async function () {
            const title = "Fix bugs";
            const description = "Fix all bugs";
            const price = ethers.parseEther("1");
            const deadline = Math.floor(Date.now() / 1000) + 3600;

            await expect(freelancingPlatform.createOffer(title, description, deadline, { value: price }))
                .to.emit(freelancingPlatform, "OfferCreated")
                .withArgs(0, owner.address, title, price);

            const offers = await freelancingPlatform.getAllOffers();
            expect(offers.length).to.equal(1);
            expect(offers[0].title).to.equal(title);
            expect(offers[0].price).to.equal(price);
        });

        it("Should fail if price is 0", async function () {
            const deadline = Math.floor(Date.now() / 1000) + 3600;
            await expect(freelancingPlatform.createOffer("Title", "Desc", deadline, { value: 0 }))
                .to.be.revertedWith("Price must be greater than 0");
        });
    });

    describe("Accept Offer", function () {
        it("Should allow freelancer to accept offer", async function () {
            const price = ethers.parseEther("1");
            const deadline = Math.floor(Date.now() / 1000) + 3600;
            await freelancingPlatform.createOffer("Title", "Desc", deadline, { value: price });

            await expect(freelancingPlatform.connect(freelancer).acceptOffer(0))
                .to.emit(freelancingPlatform, "OfferAccepted")
                .withArgs(0, freelancer.address);

            const offers = await freelancingPlatform.getAllOffers();
            expect(offers[0].freelancer).to.equal(freelancer.address);
            expect(offers[0].isAccepted).to.equal(true);
        });

        it("Should fail if client tries to accept own offer", async function () {
            const price = ethers.parseEther("1");
            const deadline = Math.floor(Date.now() / 1000) + 3600;
            await freelancingPlatform.createOffer("Title", "Desc", deadline, { value: price });

            await expect(freelancingPlatform.acceptOffer(0))
                .to.be.revertedWith("Client cannot accept their own offer");
        });
    });

    describe("Complete Offer", function () {
        it("Should release funds when marked as done", async function () {
            const price = ethers.parseEther("1");
            const deadline = Math.floor(Date.now() / 1000) + 3600;
            await freelancingPlatform.createOffer("Title", "Desc", deadline, { value: price });

            await freelancingPlatform.connect(freelancer).acceptOffer(0);

            // Check balance before
            const balanceBefore = await ethers.provider.getBalance(freelancer.address);

            await expect(freelancingPlatform.markAsDone(0))
                .to.emit(freelancingPlatform, "OfferCompleted")
                .withArgs(0, owner.address, freelancer.address, price);

            const balanceAfter = await ethers.provider.getBalance(freelancer.address);
            expect(balanceAfter).to.equal(balanceBefore + price);
        });

        it("Should not allow non-client to mark as done", async function () {
            const price = ethers.parseEther("1");
            const deadline = Math.floor(Date.now() / 1000) + 3600;
            await freelancingPlatform.createOffer("Title", "Desc", deadline, { value: price });

            await freelancingPlatform.connect(freelancer).acceptOffer(0);

            await expect(freelancingPlatform.connect(freelancer).markAsDone(0))
                .to.be.revertedWith("Only the client can perform this action");
        });
    });

});
