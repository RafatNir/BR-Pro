describe("BR Pro account and registration flow", () => {
  it("signs up, creates, edits, deletes, and signs out", () => {
    const uniqueId = Date.now();
    const email = `brpro.e2e.${uniqueId}@example.com`;
    const originalBusiness = `E2E Business ${uniqueId}`;
    const updatedBusiness = `Updated E2E Business ${uniqueId}`;

    cy.visit("/");
    cy.contains("h1", "BR Pro").should("be.visible");
    cy.get('a[href="/register"]').last().click();

    cy.get("#name").type("BR Pro E2E Tester");
    cy.get("#email").type(email);
    cy.get("#password").type("TestPassword123!");
    cy.contains("button", "Create account").click();
    cy.location("pathname").should("eq", "/registrations");

    cy.contains("button", "Add registration").click();
    cy.get("#businessName").type(originalBusiness);
    cy.get("#ownerName").type("BR Pro E2E Tester");
    cy.get("#registrationNumber").type(String(uniqueId));
    cy.get("#businessType").select("Sole Proprietorship");
    cy.get("#province").select("Ontario");
    cy.contains("button", "Create registration").click();
    cy.contains("tr", originalBusiness).should("be.visible");

    cy.contains("tr", originalBusiness).within(() => {
      cy.contains("button", "Edit").click();
    });
    cy.get("#businessName").clear().type(updatedBusiness);
    cy.contains("button", "Save changes").click();
    cy.contains("tr", updatedBusiness).should("be.visible");

    cy.on("window:confirm", () => true);
    cy.contains("tr", updatedBusiness).within(() => {
      cy.contains("button", "Delete").click();
    });
    cy.contains("tr", updatedBusiness).should("not.exist");

    cy.contains("button", "Sign Out").click();
    cy.location("pathname").should("eq", "/");
    cy.get('a[href="/login"]').should("be.visible");

    cy.screenshot("brpro-e2e-passed");
  });
});